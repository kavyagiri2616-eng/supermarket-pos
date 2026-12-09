const { ipcMain } = require('electron');
const scaleService = require('../services/scaleService');

module.exports = function registerScaleIpc() {
  ipcMain.handle('connectScale', async (event, { comPort, baudRate }) => {
    try {
      return await scaleService.connect(comPort, baudRate);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('fetchWeight', async () => {
    try {
      const weight = await scaleService.fetchWeight();
      return { success: true, weight };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });
};
