const gstService = require('./gstService');

module.exports = {
  getFinancialYear() {
    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();
    // Indian FY starts in April (4)
    if (month >= 4) {
      return `${String(year).slice(-2)}${String(year + 1).slice(-2)}`;
    }
    return `${String(year - 1).slice(-2)}${String(year).slice(-2)}`;
  },

  generateInvoiceNumber(db) {
    const fy = this.getFinancialYear();
    const prefix = 'INV';
    
    db.prepare('BEGIN EXCLUSIVE TRANSACTION').run();
    try {
      let currentSeq = db.prepare('SELECT current_value FROM sequences WHERE name = ? AND fy = ?').get('invoice', fy);
      let seqNum = 1;
      
      if (currentSeq) {
        seqNum = currentSeq.current_value + 1;
        db.prepare('UPDATE sequences SET current_value = ? WHERE name = ? AND fy = ?').run(seqNum, 'invoice', fy);
      } else {
        db.prepare('INSERT INTO sequences (name, fy, current_value) VALUES (?, ?, ?)').run('invoice', fy, seqNum);
      }
      
      db.prepare('COMMIT').run();
      return `${prefix}/${fy}/${String(seqNum).padStart(6, '0')}`;
    } catch (error) {
      db.prepare('ROLLBACK').run();
      throw error;
    }
  },

  processPayment(db, params) {
    const {
      cartItems, paymentMode, paymentDetails, cashReceived,
      customerId, customerGstin, isInterState, discountAmount,
      discountType, cashierId, counterNumber
    } = params;

    const cartCalc = gstService.calculateCartGST(cartItems, isInterState);
    const invoiceNumber = this.generateInvoiceNumber(db);
    
    db.prepare('BEGIN TRANSACTION').run();
    try {
      const billStmt = db.prepare(`
        INSERT INTO bills (
          invoice_number, customer_id, customer_gstin, is_inter_state,
          subtotal, total_cgst, total_sgst, total_igst, total_cess,
          discount_amount, grand_total, net_payable, payment_mode, payment_details,
          cash_received, cashier_id, counter_number, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `);
      
      const billResult = billStmt.run(
        invoiceNumber, customerId || null, customerGstin || null, isInterState ? 1 : 0,
        cartCalc.subtotal, cartCalc.totalCGST, cartCalc.totalSGST, cartCalc.totalIGST,
        cartCalc.totalCess, discountAmount || 0, cartCalc.grandTotal, cartCalc.grandTotal, paymentMode,
        JSON.stringify(paymentDetails || {}), cashReceived || 0, cashierId, counterNumber
      );
      
      const billId = billResult.lastInsertRowid;
      
      const itemStmt = db.prepare(`
        INSERT INTO bill_items (
          bill_id, product_id, product_name, barcode, quantity, unit, unit_price,
          taxable_value, gst_rate, cgst_amount, sgst_amount, igst_amount, total_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      const updateStockStmt = db.prepare(`
        UPDATE products SET stock_qty = stock_qty - ? WHERE id = ?
      `);
      
      const getBatchesStmt = db.prepare(`
        SELECT id, available_qty FROM product_batches 
        WHERE product_id = ? AND available_qty > 0 
        ORDER BY created_at ASC
      `);
      
      const updateBatchStmt = db.prepare(`
        UPDATE product_batches SET available_qty = available_qty - ? WHERE id = ?
      `);
      
      for (const item of cartCalc.items) {
        const itemQty = item.quantity ?? item.qty ?? 1;
        const itemPrice = item.sellingPrice ?? item.selling_price ?? item.price ?? 0;
        
        itemStmt.run(
          billId, item.id, item.name, item.barcode || null, itemQty, item.unit || 'pcs', itemPrice,
          item.gstDetails.taxableValue, item.gstRate ?? item.gst_rate ?? 0, item.gstDetails.cgstAmount, item.gstDetails.sgstAmount, item.gstDetails.igstAmount, item.gstDetails.totalWithTax
        );
        
        // FIFO Batch Deduction
        let qtyToDeduct = itemQty;
        const batches = getBatchesStmt.all(item.id);
        for (const batch of batches) {
          if (qtyToDeduct <= 0) break;
          const deductFromBatch = Math.min(batch.available_qty, qtyToDeduct);
          updateBatchStmt.run(deductFromBatch, batch.id);
          qtyToDeduct -= deductFromBatch;
        }

        updateStockStmt.run(itemQty, item.id);
      }
      
      if (customerId && cartCalc.grandTotal > 0) {
        const points = Math.floor(cartCalc.grandTotal / 100); 
        db.prepare('UPDATE customers SET loyalty_points = loyalty_points + ? WHERE id = ?').run(points, customerId);
      }
      
      // Update cash drawer session
      let cashSales = 0, cardSales = 0, upiSales = 0;
      if (paymentMode === 'cash') cashSales = cartCalc.grandTotal;
      else if (paymentMode === 'card') cardSales = cartCalc.grandTotal;
      else if (paymentMode === 'upi') upiSales = cartCalc.grandTotal;
      else if (paymentMode === 'split' && paymentDetails) {
        cashSales = parseFloat(paymentDetails.cash) || 0;
        cardSales = parseFloat(paymentDetails.card) || 0;
        upiSales = parseFloat(paymentDetails.upi) || 0;
      }
      
      db.prepare(`
        UPDATE cash_drawer_sessions 
        SET total_cash_sales = total_cash_sales + ?,
            total_card_sales = total_card_sales + ?,
            total_upi_sales = total_upi_sales + ?
        WHERE user_id = ? AND counter_number = ? AND status = 'open'
      `).run(cashSales, cardSales, upiSales, cashierId, counterNumber);
      
      // Queue for Cloud Sync
      if (global.syncService) {
        global.syncService.queueSync('bill', billId, 'CREATE', { billId, invoiceNumber, grandTotal: cartCalc.grandTotal, items: cartCalc.items });
      }
      
      db.prepare('COMMIT').run();
      return { billId, invoiceNumber, grandTotal: cartCalc.grandTotal };
    } catch (error) {
      db.prepare('ROLLBACK').run();
      throw error;
    }
  },

  holdBill(db, {cartItems, customerId, heldBy, notes}) {
    const stmt = db.prepare(`
      INSERT INTO held_bills (cart_data, customer_id, held_by, notes)
      VALUES (?, ?, ?, ?)
    `);
    const info = stmt.run(JSON.stringify(cartItems), customerId || null, heldBy, notes || '');
    return info.lastInsertRowid;
  },

  resumeBill(db, heldBillId) {
    const bill = db.prepare('SELECT * FROM held_bills WHERE id = ?').get(heldBillId);
    if (bill) {
      db.prepare('DELETE FROM held_bills WHERE id = ?').run(heldBillId);
      return {
        ...bill,
        cartItems: JSON.parse(bill.cart_data)
      };
    }
    throw new Error('Held bill not found');
  },

  cancelBill(db, billId, reason) {
    db.prepare('BEGIN TRANSACTION').run();
    try {
      const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(billId);
      if (!bill) throw new Error('Bill not found');

      const items = db.prepare('SELECT product_id, quantity FROM bill_items WHERE bill_id = ?').all(billId);
      const updateStock = db.prepare('UPDATE products SET stock_qty = stock_qty + ? WHERE id = ?');
      const latestBatch = db.prepare('SELECT id FROM product_batches WHERE product_id = ? ORDER BY created_at DESC LIMIT 1');
      const updateBatch = db.prepare('UPDATE product_batches SET available_qty = available_qty + ? WHERE id = ?');
      
      for (const item of items) {
        updateStock.run(item.quantity, item.product_id);
        const batch = latestBatch.get(item.product_id);
        if (batch) {
          updateBatch.run(item.quantity, batch.id);
        }
      }
      
      db.prepare(`
        UPDATE bills 
        SET status = "cancelled", 
            notes = CASE WHEN notes IS NULL OR notes = "" THEN ? ELSE notes || ? END 
        WHERE id = ?
      `).run(`Cancel Reason: ${reason}`, `\nCancel Reason: ${reason}`, billId);
      
      // Audit Logging
      db.prepare(`
        INSERT INTO audit_log (table_name, record_id, action, old_data, new_data)
        VALUES (?, ?, ?, ?, ?)
      `).run('bills', billId, 'CANCEL_BILL', JSON.stringify(bill), JSON.stringify({ ...bill, status: 'cancelled', cancel_reason: reason }));

      // Queue for Cloud Sync
      if (global.syncService) {
        global.syncService.queueSync('bill', billId, 'CANCEL', { reason });
      }

      db.prepare('COMMIT').run();
      return true;
    } catch (err) {
      db.prepare('ROLLBACK').run();
      throw err;
    }
  },

  getHeldBills(db) {
    return db.prepare('SELECT * FROM held_bills ORDER BY held_at DESC').all();
  },

  getBillByInvoiceNumber(db, invoiceNumber) {
    const bill = db.prepare('SELECT * FROM bills WHERE invoice_number = ?').get(invoiceNumber);
    if (!bill) return null;
    const items = db.prepare(`
      SELECT bi.*, p.name, p.barcode 
      FROM bill_items bi 
      JOIN products p ON bi.product_id = p.id 
      WHERE bi.bill_id = ?
    `).all(bill.id);
    bill.items = items;
    return bill;
  },

  processReturn(db, { billId, returnItems, refundAmount, refundMode, reason, userId }) {
    db.prepare('BEGIN TRANSACTION').run();
    try {
      const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(billId);
      if (!bill) throw new Error('Bill not found');

      // 1. Create Return Record
      const returnStmt = db.prepare(`
        INSERT INTO returns (original_bill_id, refund_amount, refund_mode, reason, processed_by)
        VALUES (?, ?, ?, ?, ?)
      `);
      const returnId = returnStmt.run(billId, refundAmount, refundMode, reason, userId).lastInsertRowid;

      const updateStock = db.prepare('UPDATE products SET stock_qty = stock_qty + ? WHERE id = ?');
      const insertReturnItem = db.prepare(`
        INSERT INTO return_items (return_id, product_id, quantity, refund_value)
        VALUES (?, ?, ?, ?)
      `);

      // 2. Process Items
      for (const item of returnItems) {
        // Restore stock
        updateStock.run(item.returnQty, item.product_id);
        
        // Log return item
        insertReturnItem.run(returnId, item.product_id, item.returnQty, item.refundValue);
      }

      // 3. Adjust Cash Drawer if refund was cash
      if (refundMode === 'cash') {
        const session = db.prepare('SELECT id FROM cash_drawer_sessions WHERE user_id = ? AND status = "open" ORDER BY id DESC LIMIT 1').get(userId);
        if (session) {
          db.prepare('UPDATE cash_drawer_sessions SET cash_out = cash_out + ? WHERE id = ?').run(refundAmount, session.id);
        }
      }

      // Audit Log
      db.prepare(`
        INSERT INTO audit_log (table_name, record_id, action, old_data, new_data)
        VALUES (?, ?, ?, ?, ?)
      `).run('returns', returnId, 'PROCESS_RETURN', null, JSON.stringify({ billId, returnItems, refundAmount }));

      db.prepare('COMMIT').run();
      return { success: true, returnId };
    } catch (err) {
      db.prepare('ROLLBACK').run();
      throw err;
    }
  }
};
