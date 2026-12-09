const { ipcMain } = require('electron');
const customerService = require('../services/customerService');

module.exports = function registerCustomerIpc(db) {
  ipcMain.handle('getCustomers', async () => {
    try {
      return customerService.getAllCustomers(db);
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  ipcMain.handle('saveCustomer', async (event, data) => {
    try {
      return customerService.saveCustomer(db, data);
    } catch (err) {
      return { error: err.message };
    }
  });
};
