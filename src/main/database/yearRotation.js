const fs = require('fs');
const path = require('path');
const { getCurrentFY, getDbPath } = require('./connection');

function checkYearRotation(db) {
  const currentFY = getCurrentFY();
  const dbPath = getDbPath();
  if (!dbPath) return false;
  
  const currentDbFileName = path.basename(dbPath);
  const expectedDbFileName = `pos_${currentFY}.db`;
  
  if (currentDbFileName !== expectedDbFileName) {
    return true; // Rotation needed
  }
  return false;
}

function rotateYear(oldDbPath, newDbPath) {
  const Database = require('better-sqlite3');
  
  if (fs.existsSync(newDbPath)) {
    throw new Error('New financial year database already exists.');
  }

  // We could just create a new DB, run migrations, and then copy master data
  const newDb = new Database(newDbPath);
  newDb.pragma('journal_mode = WAL');
  newDb.pragma('foreign_keys = ON');

  const { runMigrations } = require('./migrations');
  runMigrations(newDb);

  const oldDb = new Database(oldDbPath);
  
  // Attach old DB to new DB to copy data
  newDb.prepare(`ATTACH DATABASE ? AS old_db`).run(oldDbPath);

  const transaction = newDb.transaction(() => {
    // Copy Master Data
    newDb.exec(`INSERT INTO users SELECT * FROM old_db.users`);
    newDb.exec(`INSERT INTO categories SELECT * FROM old_db.categories`);
    newDb.exec(`INSERT INTO products SELECT * FROM old_db.products`);
    newDb.exec(`INSERT INTO store_settings SELECT * FROM old_db.store_settings`);
    newDb.exec(`INSERT INTO customers SELECT * FROM old_db.customers`);
    newDb.exec(`INSERT INTO role_permissions SELECT * FROM old_db.role_permissions`);
    newDb.exec(`INSERT INTO feature_flags SELECT * FROM old_db.feature_flags`);
    newDb.exec(`INSERT INTO theme_settings SELECT * FROM old_db.theme_settings`);
  });

  transaction();
  newDb.prepare('DETACH DATABASE old_db').run();
  
  oldDb.close();
  newDb.close();
  
  console.log('Successfully rotated database to new financial year.');
}

function listArchivedYears() {
  const dbPath = getDbPath();
  if (!dbPath) return [];
  
  const dir = path.dirname(dbPath);
  const files = fs.readdirSync(dir);
  
  return files
    .filter(f => f.startsWith('pos_') && f.endsWith('.db'))
    .map(f => {
      const match = f.match(/pos_(\d{4})\.db/);
      return match ? match[1] : null;
    })
    .filter(Boolean)
    .sort();
}

function attachArchivedDb(db, fyCode) {
  const dir = path.dirname(getDbPath());
  const archivedPath = path.join(dir, `pos_${fyCode}.db`);
  
  if (!fs.existsSync(archivedPath)) {
    throw new Error(`Archived database for FY ${fyCode} does not exist.`);
  }
  
  db.prepare(`ATTACH DATABASE ? AS archive_${fyCode}`).run(archivedPath);
  return `archive_${fyCode}`;
}

module.exports = {
  getCurrentFY,
  checkYearRotation,
  rotateYear,
  listArchivedYears,
  attachArchivedDb
};
