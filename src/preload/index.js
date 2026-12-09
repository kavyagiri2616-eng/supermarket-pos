import { contextBridge, ipcRenderer } from 'electron'

// Custom APIs for renderer
const api = {
  // Generic invoke
  invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
  
  // Generic send
  send: (channel, ...args) => ipcRenderer.send(channel, ...args),
  
  // Generic on
  on: (channel, listener) => {
    const subscription = (event, ...args) => listener(event, ...args)
    ipcRenderer.on(channel, subscription)
    return () => {
      ipcRenderer.removeListener(channel, subscription)
    }
  },

  // Specific methods used by the UI builder
  importProducts: (path) => ipcRenderer.invoke('importProducts', path),
  saveCustomer: (data) => ipcRenderer.invoke('saveCustomer', data),
  saveFlags: (flags) => ipcRenderer.invoke('saveFlags', flags),
  getLowStock: () => ipcRenderer.invoke('getLowStock'),
  printReceipt: (data) => ipcRenderer.invoke('printReceipt', data),
  saveProduct: (data) => ipcRenderer.invoke('saveProduct', data),
  // Report API
  getSalesReport: (data) => ipcRenderer.invoke('getSalesReport', data),
  getGSTReport: (data) => ipcRenderer.invoke('getGSTReport', data),
  getProfitReport: (data) => ipcRenderer.invoke('getProfitReport', data),
  getAnalyticsData: (data) => ipcRenderer.invoke('getAnalyticsData', data),
  exportPDF: (data, name) => ipcRenderer.invoke('exportPDF', data, name),
  exportExcel: (data, name) => ipcRenderer.invoke('exportExcel', data, name),
  exportGSTR1: (data) => ipcRenderer.invoke('exportGSTR1', data),
  exportGSTR2: (data) => ipcRenderer.invoke('exportGSTR2', data),
  generateLabels: (products, options) => ipcRenderer.invoke('generateLabels', products, options),
  getFeatureFlags: () => ipcRenderer.invoke('getFeatureFlags'),
  updateFeatureFlag: (data) => ipcRenderer.invoke('updateFeatureFlag', data),
  login: (creds) => ipcRenderer.invoke('login', creds),
  getProducts: () => ipcRenderer.invoke('getProducts'),
  searchProducts: (q) => ipcRenderer.invoke('searchProducts', q),
  adjustInventory: (data) => ipcRenderer.invoke('adjustInventory', data),
  getCustomers: () => ipcRenderer.invoke('getCustomers'),
  saveBill: (bill) => ipcRenderer.invoke('saveBill', bill),
  getBills: () => ipcRenderer.invoke('getBills'),
  cancelBill: (id, reason) => ipcRenderer.invoke('cancelBill', id, reason),
  holdBill: (data) => ipcRenderer.invoke('holdBill', data),
  resumeBill: (id) => ipcRenderer.invoke('resumeBill', id),
  getHeldBills: () => ipcRenderer.invoke('getHeldBills'),
  getBillByInvoiceNumber: (num) => ipcRenderer.invoke('getBillByInvoiceNumber', num),
  processReturn: (data) => ipcRenderer.invoke('processReturn', data),
  getStoreSettings: () => ipcRenderer.invoke('getStoreSettings'),
  saveStoreSettings: (settings) => ipcRenderer.invoke('saveStoreSettings', settings),
  getThemeSettings: () => ipcRenderer.invoke('getThemeSettings'),
  saveThemeSettings: (theme) => ipcRenderer.invoke('saveThemeSettings', theme),
  
  // Drawer API
  openSession: (data) => ipcRenderer.invoke('openSession', data),
  closeSession: (data) => ipcRenderer.invoke('closeSession', data),
  getCurrentSession: (data) => ipcRenderer.invoke('getCurrentSession', data),
  getReconciliations: (status) => ipcRenderer.invoke('getReconciliations', status),
  approveReconciliation: (data) => ipcRenderer.invoke('approveReconciliation', data),
  
  // Scale API
  connectScale: (data) => ipcRenderer.invoke('connectScale', data),
  fetchWeight: () => ipcRenderer.invoke('fetchWeight'),
  
  // Vendor & PO API
  getVendors: () => ipcRenderer.invoke('getVendors'),
  addVendor: (data) => ipcRenderer.invoke('addVendor', data),
  getPurchaseOrders: () => ipcRenderer.invoke('getPurchaseOrders'),
  createPurchaseOrder: (data) => ipcRenderer.invoke('createPurchaseOrder', data),
  receivePurchaseOrder: (data) => ipcRenderer.invoke('receivePurchaseOrder', data),
  
  getPermissions: () => ipcRenderer.invoke('getPermissions'),
  savePermissions: (perms) => ipcRenderer.invoke('savePermissions', perms),
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', {
      ipcRenderer: {
        send: (channel, ...args) => ipcRenderer.send(channel, ...args),
        invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
        on: (channel, listener) => ipcRenderer.on(channel, (event, ...args) => listener(event, ...args)),
        removeListener: (channel, listener) => ipcRenderer.removeListener(channel, listener)
      }
    })
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = { ipcRenderer }
  window.api = api
}
