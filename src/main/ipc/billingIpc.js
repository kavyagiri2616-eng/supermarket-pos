const { ipcMain } = require('electron');
const billingService = require('../services/billingService');
const printService = require('../services/printService');

module.exports = function registerBillingIpc(db) {
  ipcMain.handle('printReceipt', async (event, data) => {
    try {
      return printService.printReceipt(db, data);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });
  
  ipcMain.handle('saveBill', async (event, bill) => {
    try {
      return billingService.processPayment(db, bill);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('getBills', async () => {
    try {
      return billingService.getBills(db);
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  ipcMain.handle('holdBill', async (event, data) => {
    try {
      return billingService.holdBill(db, data);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('resumeBill', async (event, id) => {
    try {
      return billingService.resumeBill(db, id);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('getHeldBills', async () => {
    try {
      return billingService.getHeldBills(db);
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  ipcMain.handle('cancelBill', async (event, billId, reason) => {
    try {
      return billingService.cancelBill(db, billId, reason);
    } catch (err) {
      return { error: err.message };
    }
  });

  ipcMain.handle('getBillByInvoiceNumber', async (event, invoiceNumber) => {
    try {
      return billingService.getBillByInvoiceNumber(db, invoiceNumber);
    } catch (err) {
      return { error: err.message };
    }
  });

  ipcMain.handle('processReturn', async (event, data) => {
    try {
      return billingService.processReturn(db, data);
    } catch (err) {
      return { error: err.message };
    }
  });
};
