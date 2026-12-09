const PDFDocument = require('pdfkit');
const fs = require('fs');

module.exports = {
  async generateInvoice(db, billId, outputPath) {
    return new Promise((resolve, reject) => {
      try {
        const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(billId);
        if (!bill) throw new Error('Bill not found');
        
        const items = db.prepare('SELECT bi.*, p.hsn_code FROM bill_items bi LEFT JOIN products p ON bi.product_id = p.id WHERE bill_id = ?').all(billId);
        
        const doc = new PDFDocument({ margin: 50 });
        const writeStream = fs.createWriteStream(outputPath);
        
        doc.pipe(writeStream);
        
        doc.fontSize(20).text('TAX INVOICE', { align: 'center' });
        doc.moveDown();
        
        doc.fontSize(10).text(`Invoice No: ${bill.invoice_number}`);
        doc.text(`Date: ${new Date(bill.created_at).toLocaleString()}`);
        doc.moveDown();
        
        // Items Table
        let y = doc.y;
        doc.text('Item', 50, y);
        doc.text('HSN', 200, y);
        doc.text('Qty', 270, y);
        doc.text('Price', 320, y);
        doc.text('Taxable', 380, y);
        doc.text('Total', 480, y);
        
        doc.moveTo(50, y + 15).lineTo(550, y + 15).stroke();
        
        y += 20;
        for (const item of items) {
          doc.text(item.product_name.substring(0, 25), 50, y);
          doc.text(item.hsn_code || '-', 200, y);
          doc.text(item.quantity.toString(), 270, y);
          doc.text(item.selling_price.toString(), 320, y);
          doc.text(item.taxable_value.toString(), 380, y);
          doc.text(item.total_with_tax.toString(), 480, y);
          y += 20;
        }
        
        doc.moveTo(50, y + 5).lineTo(550, y + 5).stroke();
        y += 15;
        
        doc.text(`Subtotal: ${bill.subtotal}`, 380, y);
        y += 15;
        doc.text(`CGST: ${bill.total_cgst}`, 380, y);
        y += 15;
        doc.text(`SGST: ${bill.total_sgst}`, 380, y);
        y += 15;
        if (bill.total_igst > 0) {
          doc.text(`IGST: ${bill.total_igst}`, 380, y);
          y += 15;
        }
        doc.fontSize(12).text(`Grand Total: ${bill.grand_total}`, 380, y, { bold: true });
        
        doc.end();
        
        writeStream.on('finish', () => resolve(outputPath));
        writeStream.on('error', reject);
      } catch (err) {
        reject(err);
      }
    });
  }
};
