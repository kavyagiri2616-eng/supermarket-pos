module.exports = {
  getVendors(db) {
    return db.prepare('SELECT * FROM vendors ORDER BY name').all();
  },

  addVendor(db, vendor) {
    const stmt = db.prepare(`
      INSERT INTO vendors (name, contact_person, phone, email, gstin, address)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(vendor.name, vendor.contactPerson, vendor.phone, vendor.email, vendor.gstin, vendor.address);
    return info.lastInsertRowid;
  },

  getPurchaseOrders(db) {
    return db.prepare(`
      SELECT po.*, v.name as vendor_name 
      FROM purchase_orders po 
      LEFT JOIN vendors v ON po.vendor_id = v.id 
      ORDER BY po.created_at DESC
    `).all();
  },

  createPurchaseOrder(db, po) {
    db.prepare('BEGIN TRANSACTION').run();
    try {
      const poNum = `PO-${Date.now()}`;
      const stmt = db.prepare(`
        INSERT INTO purchase_orders (po_number, vendor_id, total_amount, expected_date, notes)
        VALUES (?, ?, ?, ?, ?)
      `);
      const info = stmt.run(poNum, po.vendorId, po.totalAmount, po.expectedDate, po.notes);
      const poId = info.lastInsertRowid;

      const itemStmt = db.prepare(`
        INSERT INTO purchase_order_items (po_id, product_id, ordered_qty, unit_cost, total_cost)
        VALUES (?, ?, ?, ?, ?)
      `);

      for (const item of po.items) {
        itemStmt.run(poId, item.productId, item.qty, item.unitCost, item.totalCost);
      }

      db.prepare('COMMIT').run();
      return poId;
    } catch (err) {
      db.prepare('ROLLBACK').run();
      throw err;
    }
  },

  receivePurchaseOrder(db, { poId, receivedItems }) {
    db.prepare('BEGIN TRANSACTION').run();
    try {
      db.prepare('UPDATE purchase_orders SET status = "received", received_date = datetime("now", "localtime") WHERE id = ?').run(poId);
      
      const updateItemStmt = db.prepare('UPDATE purchase_order_items SET received_qty = ? WHERE po_id = ? AND product_id = ?');
      const addBatchStmt = db.prepare(`
        INSERT INTO product_batches (product_id, po_id, batch_no, mfg_date, expiry_date, initial_qty, available_qty)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const updateStockStmt = db.prepare('UPDATE products SET stock_qty = stock_qty + ? WHERE id = ?');

      for (const item of receivedItems) {
        updateItemStmt.run(item.receivedQty, poId, item.productId);
        
        // Create batch for FIFO
        const batchNo = `B-${poId}-${item.productId}-${Date.now()}`;
        addBatchStmt.run(item.productId, poId, batchNo, item.mfgDate || null, item.expiryDate || null, item.receivedQty, item.receivedQty);
        
        // Increment global product stock
        updateStockStmt.run(item.receivedQty, item.productId);
      }

      db.prepare('COMMIT').run();
      return true;
    } catch (err) {
      db.prepare('ROLLBACK').run();
      throw err;
    }
  }
};
