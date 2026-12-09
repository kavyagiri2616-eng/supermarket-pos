const { ipcMain } = require('electron');
const barcodeService = require('../services/barcodeService');

module.exports = function registerBarcodeIpc(db) {
  ipcMain.handle('generateLabels', async (event, products, options) => {
    try {
      const filepath = await barcodeService.generateLabelsPDF(products, options);
      return { success: true, filepath };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });
};
