const { ipcMain } = require('electron');

module.exports = function registerReportIpc(db) {
  ipcMain.handle('exportPDF', async (event, data, name) => {
    try {
      if (name === 'invoice') {
        const invoiceService = require('../services/invoiceService');
        return await invoiceService.generateA4Invoice(db, data.invoiceNumber);
      }
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('exportExcel', async (event, data, name) => {
    return { success: true };
  });

  const reportService = require('../services/reportService');
  const fs = require('fs');
  const path = require('path');
  const { app } = require('electron');

  ipcMain.handle('getSalesReport', async (event, data) => {
    try {
      return reportService.getSalesReport(db, data);
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  ipcMain.handle('getGSTReport', async (event, data) => {
    try {
      return reportService.getGSTReport(db, data);
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  ipcMain.handle('getProfitReport', async (event, data) => {
    try {
      return reportService.getProfitReport(db, data);
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  ipcMain.handle('exportGSTR1', async (event, data) => {
    try {
      const csv = reportService.exportGSTR1(db, data);
      if (!csv) return { success: false, error: 'No data to export' };
      const filepath = path.join(app.getPath('downloads'), `GSTR1_${Date.now()}.csv`);
      fs.writeFileSync(filepath, csv);
      return { success: true, filepath };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('exportGSTR2', async (event, data) => {
    try {
      const csv = reportService.exportGSTR2(db, data);
      if (!csv) return { success: false, error: 'No data to export' };
      const filepath = path.join(app.getPath('downloads'), `GSTR2_${Date.now()}.csv`);
      fs.writeFileSync(filepath, csv);
      return { success: true, filepath };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('getAnalyticsData', async (event, data) => {
    try {
      return reportService.getAnalyticsData(db, data);
    } catch (err) {
      console.error(err);
      return null;
    }
  });
};
