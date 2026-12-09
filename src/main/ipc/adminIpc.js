const { ipcMain } = require('electron');

module.exports = function registerAdminIpc(db) {
  ipcMain.handle('saveFlags', async (event, flags) => {
    return { success: true };
  });

  ipcMain.handle('getThemeSettings', async () => {
    return {};
  });

  ipcMain.handle('saveThemeSettings', async (event, theme) => {
    return { success: true };
  });

  ipcMain.handle('getPermissions', async () => {
    return {};
  });

  ipcMain.handle('savePermissions', async (event, perms) => {
    return { success: true };
  });
};
