const { ipcMain } = require('electron');
const drawerService = require('../services/drawerService');

module.exports = function registerDrawerIpc(db) {
  ipcMain.handle('openSession', async (event, data) => {
    try {
      return drawerService.openSession(db, data);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('closeSession', async (event, data) => {
    try {
      return drawerService.closeSession(db, data);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('getCurrentSession', async (event, { userId, counterNumber }) => {
    try {
      return drawerService.getCurrentSession(db, userId, counterNumber);
    } catch (err) {
      console.error(err);
      return null;
    }
  });

  ipcMain.handle('getReconciliations', async (event, status) => {
    try {
      return drawerService.getReconciliations(db, status);
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  ipcMain.handle('approveReconciliation', async (event, data) => {
    try {
      return drawerService.approveReconciliation(db, data);
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });
};
