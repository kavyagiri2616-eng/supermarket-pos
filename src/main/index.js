const { app, BrowserWindow, ipcMain, Menu, globalShortcut } = require('electron')
const path = require('path')
const { initDatabase, getDb, closeDatabase } = require('./database/connection')
const { runMigrations } = require('./database/migrations')
const { seedDatabase } = require('./database/seed')
const { checkYearRotation } = require('./database/yearRotation')

// IPC handlers
const registerAuthIpc = require('./ipc/authIpc')
const registerProductIpc = require('./ipc/productIpc')
const registerBillingIpc = require('./ipc/billingIpc')
const registerCustomerIpc = require('./ipc/customerIpc')
const registerReportIpc = require('./ipc/reportIpc')
const registerSettingsIpc = require('./ipc/settingsIpc')
const registerAdminIpc = require('./ipc/adminIpc')
const registerDrawerIpc = require('./ipc/drawerIpc')
const registerScaleIpc = require('./ipc/scaleIpc')
const registerVendorIpc = require('./ipc/vendorIpc')

let mainWindow = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 768,
    minWidth: 1024,
    minHeight: 700,
    title: 'SuperMarket POS',
    icon: path.join(__dirname, '../../resources/icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false // needed for better-sqlite3 native module
    }
  })

  // Show window immediately for debugging
  mainWindow.show()
  mainWindow.maximize()
  mainWindow.webContents.openDevTools()

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Build application menu with POS keyboard shortcuts
  const menuTemplate = [
    {
      label: 'POS',
      submenu: [
        { label: 'New Bill (F2)', click: () => sendToRenderer('shortcut:new-bill') },
        { label: 'Search Product (F3)', click: () => sendToRenderer('shortcut:search') },
        { label: 'Customer Lookup (F4)', click: () => sendToRenderer('shortcut:customer') },
        { type: 'separator' },
        { label: 'Apply Discount (F7)', click: () => sendToRenderer('shortcut:discount') },
        { label: 'Hold Bill (F8)', click: () => sendToRenderer('shortcut:hold') },
        { label: 'Payment (F9)', click: () => sendToRenderer('shortcut:payment') },
        { label: 'Resume Bill (F10)', click: () => sendToRenderer('shortcut:resume') },
        { type: 'separator' },
        { label: 'Print Last (F12)', click: () => sendToRenderer('shortcut:print-last') }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(menuTemplate)
  Menu.setApplicationMenu(menu)

  // Load the renderer
  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

function sendToRenderer(channel, ...args) {
  if (mainWindow && mainWindow.webContents) {
    mainWindow.webContents.send(channel, ...args)
  }
}

// Initialize the application
app.whenReady().then(async () => {
  try {
    // Initialize database (handles yearly rotation)
    const dbPath = initDatabase()
    const db = getDb()

    // Run migrations (create tables if not exist)
    runMigrations(db)

    // Check for year rotation (April 1 boundary)
    checkYearRotation(db)

    // Seed default data if empty
    seedDatabase(db)

    // Register all IPC handlers
    registerAuthIpc(db)
    registerProductIpc(db)
    registerBillingIpc(db)
    registerCustomerIpc(db)
    registerReportIpc(db)
    registerSettingsIpc(db)
    registerAdminIpc(db)
    registerDrawerIpc(db)
    registerScaleIpc()
    registerVendorIpc(db)
    
    const registerBarcodeIpc = require('./ipc/barcodeIpc')
    registerBarcodeIpc(db)
    
    // Start Cloud Sync Engine
    const SyncService = require('./services/syncService')
    const syncService = new SyncService(db)
    syncService.start()
    
    // Store it globally if other modules need to access it
    global.syncService = syncService;

    // Start Automated Backups
    const backupService = require('./services/backupService')
    backupService.startAutoBackup()

    // Create the main window
    createWindow()
  } catch (error) {
    console.error('Failed to initialize application:', error)
    app.quit()
  }
})

// Quit when all windows are closed
app.on('window-all-closed', () => {
  closeDatabase()
  app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// Clean up on quit
app.on('before-quit', () => {
  closeDatabase()
  globalShortcut.unregisterAll()
})
