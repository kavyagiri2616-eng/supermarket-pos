const { ipcMain } = require('electron');
const vendorService = require('../services/vendorService');

module.exports = function registerVendorIpc(db) {
  ipcMain.handle('getVendors', async () => {
    try {
      return vendorService.getVendors(db);
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  ipcMain.handle('addVendor', async (event, vendor) => {
    try {
      return vendorService.addVendor(db, vendor);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('getPurchaseOrders', async () => {
    try {
      return vendorService.getPurchaseOrders(db);
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  ipcMain.handle('createPurchaseOrder', async (event, po) => {
    try {
      return vendorService.createPurchaseOrder(db, po);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('receivePurchaseOrder', async (event, data) => {
    try {
      return vendorService.receivePurchaseOrder(db, data);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });
};
