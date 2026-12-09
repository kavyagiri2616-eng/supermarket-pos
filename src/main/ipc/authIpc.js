const { ipcMain } = require('electron');
const authService = require('../services/authService');

module.exports = function registerAuthIpc(db) {
  ipcMain.handle('auth:login', async (event, { username, password }) => {
    try {
      return await authService.login(db, username, password);
    } catch (err) {
      return { error: err.message };
    }
  });

  ipcMain.handle('auth:logout', async () => {
    authService.setCurrentSession(null);
    return true;
  });

  ipcMain.handle('auth:get-current-user', async () => {
    return authService.getCurrentSession();
  });

  ipcMain.handle('auth:change-password', async (event, { newPassword }) => {
    const session = authService.getCurrentSession();
    if (!session) return { error: 'Not logged in' };
    try {
      const hash = await authService.hashPassword(newPassword);
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, session.id);
      return true;
    } catch (err) {
      return { error: err.message };
    }
  });
};
