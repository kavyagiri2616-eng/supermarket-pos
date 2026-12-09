import React, { useState, useEffect } from 'react';
import ReportExport from '../components/ReportExport';

export default function SalesReport() {
  const [salesData, setSalesData] = useState([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const loadData = async () => {
    if (window.api && window.api.getSalesReport) {
      setSalesData(await window.api.getSalesReport(dateRange));
    } else {
      setSalesData([
        { date: '2026-07-18', total: 15400, transactions: 45 },
        { date: '2026-07-19', total: 18200, transactions: 52 },
        { date: '2026-07-20', total: 12000, transactions: 30 }
      ]);
    }
  };

  useEffect(() => { loadData(); }, [dateRange]);
  const formatINR = (amt) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amt);

  const maxTotal = Math.max(...salesData.map(d => d.total), 1);

  return (
    <div className="page-container">
      <div className="glass-panel header-panel">
        <h2>Sales Report</h2>
        <div className="actions">
          <input type="date" className="glass-input" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} />
          <input type="date" className="glass-input" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} />
          <ReportExport data={salesData} reportName="Sales" dateRange={dateRange} />
        </div>
      </div>
      
      <div className="glass-panel summary-cards">
        <div className="card"><h3>Total Sales</h3><p>{formatINR(salesData.reduce((acc, d) => acc + d.total, 0))}</p></div>
        <div className="card"><h3>Transactions</h3><p>{salesData.reduce((acc, d) => acc + d.transactions, 0)}</p></div>
      </div>

      <div className="glass-panel chart-panel mt-4">
        <h3>Sales Trend</h3>
        <div className="css-bar-chart">
          {salesData.map(d => (
            <div key={d.date} className="bar-container">
              <div className="bar" style={{ height: `${(d.total / maxTotal) * 100}%` }} title={formatINR(d.total)}></div>
              <span className="label">{d.date.substring(5)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
