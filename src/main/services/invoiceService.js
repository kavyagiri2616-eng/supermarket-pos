const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { app } = require('electron');

module.exports = {
  generateA4Invoice(db, invoiceNumber) {
    return new Promise((resolve, reject) => {
      try {
        const billingService = require('./billingService');
        
        const bill = billingService.getBillByInvoiceNumber(db, invoiceNumber);
        if (!bill) throw new Error('Invoice not found');
        
        const settings = db.prepare('SELECT * FROM store_settings WHERE id = 1').get() || {
          store_name: 'Store', city: '', gstin: '', phone: ''
        };
        
        const downloadsPath = app.getPath('downloads');
        const fileName = `Invoice_${invoiceNumber.replace(/\//g, '_')}.pdf`;
        const filePath = path.join(downloadsPath, fileName);
        
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        const stream = fs.createWriteStream(filePath);
        
        doc.pipe(stream);
        
        // Header
        doc.fontSize(20).text(settings.storeName || 'SUPERMARKET POS', { align: 'center' });
        doc.fontSize(10).text(settings.address || '', { align: 'center' });
        if (settings.phone) doc.text(`Phone: ${settings.phone}`, { align: 'center' });
        if (settings.gstin) doc.text(`GSTIN: ${settings.gstin}`, { align: 'center' });
        
        doc.moveDown();
        doc.fontSize(16).text('TAX INVOICE', { align: 'center' });
        doc.moveDown();
        
        // Invoice Details
        doc.fontSize(10);
        doc.text(`Invoice No: ${bill.invoice_number}`);
        doc.text(`Date: ${new Date(bill.created_at).toLocaleString()}`);
        if (bill.customer_gstin) doc.text(`Customer GSTIN: ${bill.customer_gstin}`);
        
        doc.moveDown();
        
        // Table Header
        const tableTop = doc.y;
        doc.font('Helvetica-Bold');
        doc.text('Item', 50, tableTop);
        doc.text('Qty', 250, tableTop, { width: 50, align: 'right' });
        doc.text('Rate', 300, tableTop, { width: 70, align: 'right' });
        doc.text('Tax', 370, tableTop, { width: 70, align: 'right' });
        doc.text('Total', 440, tableTop, { width: 100, align: 'right' });
        
        doc.moveTo(50, tableTop + 15).lineTo(540, tableTop + 15).stroke();
        
        // Table Rows
        doc.font('Helvetica');
        let y = tableTop + 20;
        
        bill.items.forEach(item => {
          doc.text(item.name, 50, y, { width: 200 });
          doc.text(item.quantity.toString(), 250, y, { width: 50, align: 'right' });
          
          const rate = (item.taxable_value / item.quantity).toFixed(2);
          doc.text(rate, 300, y, { width: 70, align: 'right' });
          doc.text(item.total_tax.toFixed(2), 370, y, { width: 70, align: 'right' });
          doc.text(item.total_with_tax.toFixed(2), 440, y, { width: 100, align: 'right' });
          
          y += 20;
          if (y > 700) {
            doc.addPage();
            y = 50;
          }
        });
        
        doc.moveTo(50, y).lineTo(540, y).stroke();
        y += 10;
        
        // Totals
        doc.font('Helvetica-Bold');
        doc.text('Subtotal:', 350, y, { width: 90, align: 'right' });
        doc.text(bill.subtotal.toFixed(2), 440, y, { width: 100, align: 'right' });
        y += 15;
        
        if (bill.total_cgst > 0) {
          doc.text('CGST:', 350, y, { width: 90, align: 'right' });
          doc.text(bill.total_cgst.toFixed(2), 440, y, { width: 100, align: 'right' });
          y += 15;
          doc.text('SGST:', 350, y, { width: 90, align: 'right' });
          doc.text(bill.total_sgst.toFixed(2), 440, y, { width: 100, align: 'right' });
          y += 15;
        } else if (bill.total_igst > 0) {
          doc.text('IGST:', 350, y, { width: 90, align: 'right' });
          doc.text(bill.total_igst.toFixed(2), 440, y, { width: 100, align: 'right' });
          y += 15;
        }
        
        if (bill.discount_amount > 0) {
          doc.text('Discount:', 350, y, { width: 90, align: 'right' });
          doc.text('-' + bill.discount_amount.toFixed(2), 440, y, { width: 100, align: 'right' });
          y += 15;
        }
        
        doc.fontSize(12);
        doc.text('GRAND TOTAL:', 300, y, { width: 140, align: 'right' });
        doc.text(`Rs. ${bill.grand_total.toFixed(2)}`, 440, y, { width: 100, align: 'right' });
        
        doc.moveDown(3);
        doc.fontSize(10).font('Helvetica');
        doc.text('Thank you for shopping with us!', { align: 'center' });
        
        doc.end();
        
        stream.on('finish', () => {
          resolve({ success: true, filePath });
        });
        
        stream.on('error', (err) => {
          reject(err);
        });
        
      } catch (err) {
        reject(err);
      }
    });
  }
};
