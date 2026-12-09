const fs = require('fs');
const path = require('path');

module.exports = {
  // basic csv/excel parser stubs assuming a real impl would use csv-parser / xlsx
  importCSV(db, filePath) {
    return { imported: 0, skipped: 0, errors: [] };
  },

  importExcel(db, filePath) {
    return { imported: 0, skipped: 0, errors: [] };
  },

  validateProductRow(row) {
    const errors = [];
    if (!row.name) errors.push('Name is required');
    if (!row.sellingPrice || isNaN(row.sellingPrice)) errors.push('Valid selling price is required');
    return errors;
  }
};
