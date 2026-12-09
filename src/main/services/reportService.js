module.exports = {
  getSalesReport(db, { startDate, endDate, groupBy = 'date' }) {
    const query = `
      SELECT date(created_at) as date, COUNT(*) as bill_count, 
             SUM(grand_total) as total_revenue, 
             SUM(total_cgst + total_sgst + total_igst) as total_tax
      FROM bills
      WHERE date(created_at) >= ? AND date(created_at) <= ? AND status != 'CANCELLED'
      GROUP BY date(created_at)
      ORDER BY date(created_at) DESC
    `;
    return db.prepare(query).all(startDate, endDate);
  },

  getGSTReport(db, { startDate, endDate }) {
    const query = `
      SELECT p.hsn_code, 
             SUM(bi.taxable_value) as taxable_value,
             SUM(bi.cgst_amount) as cgst,
             SUM(bi.sgst_amount) as sgst,
             SUM(bi.igst_amount) as igst,
             SUM(bi.total_tax) as total_tax
      FROM bill_items bi
      JOIN bills b ON bi.bill_id = b.id
      JOIN products p ON bi.product_id = p.id
      WHERE date(b.created_at) >= ? AND date(b.created_at) <= ? AND b.status != 'CANCELLED'
      GROUP BY p.hsn_code
    `;
    return db.prepare(query).all(startDate, endDate);
  },

  getProfitReport(db, { startDate, endDate }) {
    const query = `
      SELECT p.name, SUM(bi.quantity) as qty_sold,
             SUM(bi.taxable_value) as total_revenue,
             SUM(p.purchase_price * bi.quantity) as total_cost,
             SUM(bi.taxable_value - (p.purchase_price * bi.quantity)) as profit
      FROM bill_items bi
      JOIN bills b ON bi.bill_id = b.id
      JOIN products p ON bi.product_id = p.id
      WHERE date(b.created_at) >= ? AND date(b.created_at) <= ? AND b.status != 'CANCELLED'
      GROUP BY p.id
    `;
    return db.prepare(query).all(startDate, endDate);
  },

  getCategoryWiseSales(db, { startDate, endDate }) {
    const query = `
      SELECT c.name as category, SUM(bi.total_amount) as sales, SUM(bi.quantity) as qty
      FROM bill_items bi
      JOIN bills b ON bi.bill_id = b.id
      JOIN products p ON bi.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE date(b.created_at) >= ? AND date(b.created_at) <= ? AND b.status != 'CANCELLED'
      GROUP BY c.id
    `;
    return db.prepare(query).all(startDate, endDate);
  },

  getTopProducts(db, { startDate, endDate, limit = 10 }) {
    const query = `
      SELECT p.name, SUM(bi.quantity) as qty, SUM(bi.total_amount) as revenue
      FROM bill_items bi
      JOIN bills b ON bi.bill_id = b.id
      JOIN products p ON bi.product_id = p.id
      WHERE date(b.created_at) >= ? AND date(b.created_at) <= ? AND b.status != 'CANCELLED'
      GROUP BY p.id
      ORDER BY qty DESC
      LIMIT ?
    `;
    return db.prepare(query).all(startDate, endDate, limit);
  },

  getAnalyticsData(db, { days = 30 }) {
    // Generate an array of the last `days` dates
    const dates = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    const startDate = dates[0];
    const endDate = dates[dates.length - 1];

    // 1. Revenue Trend
    const revenueQuery = `
      SELECT date(created_at) as date, SUM(grand_total) as revenue
      FROM bills
      WHERE date(created_at) >= ? AND date(created_at) <= ? AND status != 'CANCELLED'
      GROUP BY date(created_at)
    `;
    const revenueRows = db.prepare(revenueQuery).all(startDate, endDate);
    
    // Fill in missing dates with 0
    const revenueTrend = dates.map(date => {
      const row = revenueRows.find(r => r.date === date);
      return {
        date: date.slice(5), // MM-DD
        revenue: row ? row.revenue : 0
      };
    });

    // 2. Payment Split
    const paymentQuery = `
      SELECT payment_mode as name, SUM(grand_total) as value
      FROM bills
      WHERE date(created_at) >= ? AND date(created_at) <= ? AND status != 'CANCELLED'
      GROUP BY payment_mode
    `;
    const paymentSplit = db.prepare(paymentQuery).all(startDate, endDate);

    // 3. Top Products
    const topProducts = this.getTopProducts(db, { startDate, endDate, limit: 5 });

    return {
      revenueTrend,
      paymentSplit,
      topProducts
    };
  },

  getCashDrawerReport(db, sessionId) {
    // Basic reconciliation implementation placeholder
    return {
      expectedCash: 0,
      actualCash: 0,
      difference: 0
    };
  },

  exportGSTR1(db, { startDate, endDate }) {
    const query = `
      SELECT b.invoice_number, b.bill_date, b.customer_gstin, b.bill_type, b.place_of_supply,
             p.hsn_code, bi.taxable_value, p.gst_rate,
             bi.cgst_amount, bi.sgst_amount, bi.igst_amount, bi.total_tax
      FROM bill_items bi
      JOIN bills b ON bi.bill_id = b.id
      JOIN products p ON bi.product_id = p.id
      WHERE date(b.created_at) >= ? AND date(b.created_at) <= ? AND b.status != 'CANCELLED'
    `;
    const rows = db.prepare(query).all(startDate, endDate);
    
    if (rows.length === 0) return null;
    
    const headers = "Invoice No,Date,Customer GSTIN,Bill Type,Place of Supply,HSN Code,Taxable Value,Rate (%),CGST,SGST,IGST,Total Tax\n";
    const csv = rows.map(r => 
      `${r.invoice_number},${r.bill_date},${r.customer_gstin || ''},${r.bill_type},${r.place_of_supply || ''},${r.hsn_code || ''},${r.taxable_value},${r.gst_rate},${r.cgst_amount},${r.sgst_amount},${r.igst_amount},${r.total_tax}`
    ).join('\n');
    
    return headers + csv;
  },

  exportGSTR2(db, { startDate, endDate }) {
    const query = `
      SELECT po.po_number, po.received_date, v.gstin, v.name as vendor_name,
             p.hsn_code, poi.received_qty * poi.unit_cost as taxable_value, p.gst_rate
      FROM purchase_order_items poi
      JOIN purchase_orders po ON poi.po_id = po.id
      JOIN vendors v ON po.vendor_id = v.id
      JOIN products p ON poi.product_id = p.id
      WHERE date(po.received_date) >= ? AND date(po.received_date) <= ? AND po.status = 'received'
    `;
    const rows = db.prepare(query).all(startDate, endDate);
    
    if (rows.length === 0) return null;
    
    const headers = "PO No,Received Date,Vendor GSTIN,Vendor Name,HSN Code,Taxable Value,Rate (%)\n";
    const csv = rows.map(r => 
      `${r.po_number},${r.received_date},${r.gstin || ''},"${r.vendor_name}",${r.hsn_code || ''},${r.taxable_value},${r.gst_rate}`
    ).join('\n');
    
    return headers + csv;
  }
};
