const ThermalPrinter = require('node-thermal-printer').printer;
const PrinterTypes = require('node-thermal-printer').types;

module.exports = {
  getPrinterInstance(settings) {
    let interfaceStr = '';
    if (settings.type === 'network') {
      interfaceStr = `tcp://${settings.ip}:${settings.port}`;
    } else {
      interfaceStr = `printer:${settings.name}`;
    }
    
    return new ThermalPrinter({
      type: PrinterTypes.EPSON,
      interface: interfaceStr,
      characterSet: 'PC858_EURO',
      removeSpecialCharacters: false,
      lineCharacter: '=',
      width: settings.paperWidth === 80 ? 48 : 32
    });
  },

  formatReceipt(billData, storeSettings, printerWidth) {
    const printer = this.getPrinterInstance({ type: 'usb', name: 'dummy', paperWidth: printerWidth });
    
    printer.alignCenter();
    printer.bold(true);
    printer.println(storeSettings.storeName || 'SUPERMARKET POS');
    printer.bold(false);
    printer.println(storeSettings.address || '');
    printer.println(`GSTIN: ${storeSettings.gstin || ''}`);
    printer.drawLine();
    
    printer.alignLeft();
    printer.println(`Inv#: ${billData.invoice_number}`);
    printer.println(`Date: ${new Date(billData.created_at).toLocaleString()}`);
    printer.println(`Cashier: ${billData.cashier_id || 'Admin'}`);
    printer.drawLine();
    
    // Header
    const w = printerWidth === 80 ? 48 : 32;
    if (w === 48) {
      printer.println('Item                 Qty   Price    Amount');
    } else {
      printer.println('Item          Qty  Price  Amt');
    }
    printer.drawLine();
    
    for (const item of billData.items) {
      const name = item.product_name.substring(0, w === 48 ? 20 : 12).padEnd(w === 48 ? 20 : 12);
      const qty = String(item.quantity).padStart(3);
      const price = String(item.selling_price).padStart(7);
      const amt = String(item.total_with_tax).padStart(8);
      printer.println(`${name} ${qty} ${price} ${amt}`);
    }
    
    printer.drawLine();
    printer.alignRight();
    printer.println(`Subtotal: ${billData.subtotal}`);
    printer.println(`CGST: ${billData.total_cgst}`);
    printer.println(`SGST: ${billData.total_sgst}`);
    if (billData.discount_amount > 0) {
      printer.println(`Discount: -${billData.discount_amount}`);
    }
    printer.bold(true);
    printer.println(`Grand Total: ${billData.grand_total}`);
    printer.bold(false);
    
    printer.alignCenter();
    printer.drawLine();
    printer.println('Thank you for shopping with us!');
    printer.cut();
    
    return printer.getBuffer();
  },

  async printReceipt(db, billId) {
    const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(billId);
    const items = db.prepare('SELECT * FROM bill_items WHERE bill_id = ?').all(billId);
    bill.items = items;
    
    const settingsRows = db.prepare('SELECT key, value FROM settings WHERE category = "store" OR category = "printer"').all();
    const settings = settingsRows.reduce((acc, row) => {
      acc[row.key] = row.value;
      return acc;
    }, {});
    
    const printerWidth = parseInt(settings.printer_width || '80', 10);
    const printerInfo = {
      type: settings.printer_type || 'usb',
      name: settings.printer_name,
      ip: settings.printer_ip,
      port: settings.printer_port || 9100,
      paperWidth: printerWidth
    };
    
    const printer = this.getPrinterInstance(printerInfo);
    
    const buffer = this.formatReceipt(bill, settings, printerWidth);
    printer.append(buffer);
    
    try {
      await printer.execute();
      return true;
    } catch (error) {
      throw new Error('Printer error: ' + error.message);
    }
  },

  async testPrint(settings) {
    const printer = this.getPrinterInstance(settings);
    printer.alignCenter();
    printer.println('Test Print Successful');
    printer.drawLine();
    printer.cut();
    await printer.execute();
    return true;
  },

  async openCashDrawer(settings) {
    const printer = this.getPrinterInstance(settings);
    printer.openCashDrawer();
    await printer.execute();
    return true;
  }
};
