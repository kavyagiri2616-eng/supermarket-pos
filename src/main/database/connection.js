const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
let electronApp;
try {
  electronApp = require('electron').app;
} catch (e) {
  // Not running in Electron environment
}

let dbInstance = null;
let dbPath = '';

/**
 * Get current Indian Financial Year (YYMM format)
 * Financial year is from April 1 to March 31
 */
function getCurrentFY() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1-12

  let startYear, endYear;
  if (month >= 4) {
    startYear = year;
    endYear = year + 1;
  } else {
    startYear = year - 1;
    endYear = year;
  }

  const startYY = startYear.toString().slice(-2);
  const endYY = endYear.toString().slice(-2);
  return `${startYY}${endYY}`; // e.g., '2627'
}

/**
 * Get the appropriate directory for storing the database
 */
function getDbDir() {
  const isDev = process.env.NODE_ENV === 'development' || !electronApp?.isPackaged;
  if (isDev) {
    return path.join(process.cwd(), 'data');
  } else if (electronApp) {
    return path.join(electronApp.getPath('userData'), 'data');
  } else {
    return path.join(process.cwd(), 'data');
  }
}

/**
 * Initialize database connection
 */
function initDatabase() {
  if (dbInstance) return dbInstance;

  const dbDir = getDbDir();
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const fy = getCurrentFY();
  const dbFileName = `pos_${fy}.db`;
  dbPath = path.join(dbDir, dbFileName);

  const dbExists = fs.existsSync(dbPath);

  dbInstance = new Database(dbPath, {
    // verbose: console.log
  });

  // Enable WAL mode for better concurrency and performance
  dbInstance.pragma('journal_mode = WAL');
  dbInstance.pragma('foreign_keys = ON');

  if (!dbExists) {
    console.log(`Created new database for FY ${fy} at ${dbPath}`);
    // Migrations and seeding should be called by the application after init
  } else {
    console.log(`Connected to existing database for FY ${fy} at ${dbPath}`);
  }

  return dbInstance;
}

function getDb() {
  if (!dbInstance) {
    throw new Error('Database has not been initialized. Call initDatabase() first.');
  }
  return dbInstance;
}

function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

function getDbPath() {
  return dbPath;
}

module.exports = {
  initDatabase,
  getDb,
  closeDatabase,
  getDbPath,
  getCurrentFY
};
