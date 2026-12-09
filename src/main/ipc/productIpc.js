const { ipcMain } = require('electron');
const productService = require('../services/productService');

module.exports = function registerProductIpc(db) {
  ipcMain.handle('importProducts', async (event, path) => {
    // Left as stub for future import logic
    return { success: true };
  });
  
  ipcMain.handle('saveProduct', async (event, data) => {
    try {
      return productService.saveProduct(db, data);
    } catch (err) {
      return { error: err.message };
    }
  });

  ipcMain.handle('adjustInventory', async (event, data) => {
    try {
      return productService.adjustInventory(db, data);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('getLowStock', async () => {
    try {
      return productService.getLowStockProducts(db);
    } catch (err) {
      console.error(err);
      return [];
    }
  });
  
  ipcMain.handle('getProducts', async () => {
    try {
      return productService.getAllProducts(db);
    } catch (err) {
      console.error(err);
      return [];
    }
  });
  
  ipcMain.handle('searchProducts', async (event, q) => {
    try {
      return productService.searchProducts(db, q);
    } catch (err) {
      console.error(err);
      return [];
    }
  });
};
