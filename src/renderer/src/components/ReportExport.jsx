import React from 'react';

export default function ReportExport({ data, reportName, dateRange }) {
  const exportPDF = async () => {
    if (window.api && window.api.exportPDF) {
      await window.api.exportPDF(data, reportName);
    } else {
      alert('PDF export requested for ' + reportName);
    }
  };

  const exportExcel = async () => {
    if (window.api && window.api.exportExcel) {
      await window.api.exportExcel(data, reportName);
    } else {
      alert('Excel export requested for ' + reportName);
    }
  };

  const exportGSTR1 = async () => {
    if (!dateRange || !dateRange.start || !dateRange.end) return alert('Select date range');
    if (window.api && window.api.exportGSTR1) {
      const res = await window.api.exportGSTR1({ startDate: dateRange.start, endDate: dateRange.end });
      if (res.success) alert('GSTR-1 exported to: ' + res.filepath);
      else alert(res.error || 'Export failed');
    }
  };

  const exportGSTR2 = async () => {
    if (!dateRange || !dateRange.start || !dateRange.end) return alert('Select date range');
    if (window.api && window.api.exportGSTR2) {
      const res = await window.api.exportGSTR2({ startDate: dateRange.start, endDate: dateRange.end });
      if (res.success) alert('GSTR-2 exported to: ' + res.filepath);
      else alert(res.error || 'Export failed');
    }
  };

  return (
    <div className="export-buttons" style={{ display: 'flex', gap: '10px' }}>
      <button className="glass-btn small" onClick={exportPDF}>PDF</button>
      <button className="glass-btn small" onClick={exportExcel}>Excel</button>
      <button className="glass-btn small primary" onClick={exportGSTR1}>GSTR-1 (Sales)</button>
      <button className="glass-btn small primary" onClick={exportGSTR2}>GSTR-2 (Purchases)</button>
    </div>
  );
}
