const { ipcMain } = require('electron');

module.exports = function registerSettingsIpc(db) {
  ipcMain.handle('getStoreSettings', async () => {
    return {};
  });

  ipcMain.handle('saveStoreSettings', async (event, settings) => {
    return { success: true };
  });

  ipcMain.handle('getFeatureFlags', async () => {
    try {
      return db.prepare("SELECT * FROM feature_flags").all();
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  ipcMain.handle('updateFeatureFlag', async (event, { key, enabled }) => {
    try {
      db.prepare("UPDATE feature_flags SET is_enabled = ? WHERE feature_key = ?").run(enabled ? 1 : 0, key);
      return { success: true };
    } catch (err) {
      console.error(err);
      return { error: err.message };
    }
  });
};
