import React, { useState, useEffect } from 'react';
import ReportExport from '../components/ReportExport';

export default function GSTReport() {
  const [gstData, setGstData] = useState([]);
  
  useEffect(() => {
    if (window.api && window.api.getGSTReport) {
      window.api.getGSTReport().then(setGstData);
    } else {
      setGstData([
        { hsn: '1006', desc: 'Rice', rate: 5, taxableAmount: 50000, cgst: 1250, sgst: 1250, totalGst: 2500 },
        { hsn: '2106', desc: 'Food Prep', rate: 12, taxableAmount: 20000, cgst: 1200, sgst: 1200, totalGst: 2400 }
      ]);
    }
  }, []);

  const formatINR = (amt) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amt);

  return (
    <div className="page-container">
      <div className="glass-panel header-panel">
        <h2>GST Report (HSN-wise)</h2>
        <ReportExport data={gstData} reportName="GST_Filing" />
      </div>
      <div className="glass-panel table-panel">
        <table className="glass-table">
          <thead>
            <tr><th>HSN</th><th>Description</th><th>GST Rate</th><th>Taxable Value</th><th>CGST</th><th>SGST</th><th>Total GST</th></tr>
          </thead>
          <tbody>
            {gstData.map((row, i) => (
              <tr key={i}>
                <td>{row.hsn}</td><td>{row.desc}</td><td>{row.rate}%</td>
                <td>{formatINR(row.taxableAmount)}</td><td>{formatINR(row.cgst)}</td>
                <td>{formatINR(row.sgst)}</td><td>{formatINR(row.totalGst)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
