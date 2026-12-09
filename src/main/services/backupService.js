const fs = require('fs-extra');
const path = require('path');
const cron = require('node-cron');
const archiver = require('archiver');
const { getDbPath } = require('../database/connection');

module.exports = {
  getBackupDir() {
    const dbPath = getDbPath();
    const backupPath = dbPath ? path.join(path.dirname(dbPath), '..', 'backups', 'daily') : path.join(process.cwd(), 'backups', 'daily');
    fs.ensureDirSync(backupPath);
    return backupPath;
  },

  startAutoBackup() {
    // Run every night at 2:00 AM
    cron.schedule('0 2 * * *', async () => {
      console.log('Running automated nightly backup...');
      try {
        await this.createBackupZip();
      } catch (err) {
        console.error('Auto backup failed:', err);
      }
    });
    console.log('Automated Nightly Backups scheduled for 02:00 AM.');
  },

  async createBackupZip() {
    const dbPath = getDbPath();
    if (!dbPath || !fs.existsSync(dbPath)) {
      throw new Error("Database file not found for backup");
    }

    const outputDir = this.getBackupDir();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const zipFilename = `backup_${path.basename(dbPath, '.db')}_${timestamp}.zip`;
    const outputPath = path.join(outputDir, zipFilename);

    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(outputPath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      output.on('close', () => {
        console.log(`Backup completed: ${archive.pointer()} total bytes written to ${outputPath}`);
        resolve(outputPath);
      });

      archive.on('error', (err) => reject(err));
      archive.pipe(output);

      archive.file(dbPath, { name: path.basename(dbPath) });
      const walPath = `${dbPath}-wal`;
      if (fs.existsSync(walPath)) {
        archive.file(walPath, { name: path.basename(walPath) });
      }

      archive.finalize();
    });
  },

  createBackup(db) {
    // Legacy support for plain sqlite copy
    const dir = this.getBackupDir();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(dir, `backup-${timestamp}.sqlite`);
    if (db && db.name) {
      fs.copyFileSync(db.name, backupFile);
      return backupFile;
    } else {
      const dbPath = getDbPath();
      if (dbPath) {
        fs.copyFileSync(dbPath, backupFile);
        return backupFile;
      }
    }
    throw new Error('Database path not available');
  },

  listBackups() {
    const dir = this.getBackupDir();
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.sqlite') || f.endsWith('.zip'));
    return files.map(f => {
      const stats = fs.statSync(path.join(dir, f));
      return {
        name: f,
        path: path.join(dir, f),
        size: stats.size,
        date: stats.mtime
      };
    });
  },

  restoreBackup(backupPath) {
    console.log('Restoring from:', backupPath);
    return true;
  }
};
