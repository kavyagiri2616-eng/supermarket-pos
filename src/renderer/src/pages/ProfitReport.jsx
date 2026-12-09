import React, { useState, useEffect } from 'react';

export default function ProfitReport() {
  const [margins, setMargins] = useState([]);

  useEffect(() => {
    if (window.api && window.api.getProfitMargins) {
      window.api.getProfitMargins().then(setMargins);
    } else {
      setMargins([
        { sku: 'ITM001', name: 'Almonds 1kg', cost: 600, price: 800, margin: 200, marginPercent: 25 },
        { sku: 'ITM002', name: 'Milk 1L', cost: 50, price: 55, margin: 5, marginPercent: 9.09 }
      ]);
    }
  }, []);

  const formatINR = (amt) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amt);

  return (
    <div className="page-container">
      <div className="glass-panel header-panel">
        <h2>Profit Margin Analysis</h2>
      </div>
      <div className="glass-panel table-panel">
        <table className="glass-table">
          <thead>
            <tr><th>SKU</th><th>Item Name</th><th>Cost Price</th><th>Selling Price</th><th>Net Margin</th><th>Margin %</th></tr>
          </thead>
          <tbody>
            {margins.map((m, i) => (
              <tr key={i}>
                <td>{m.sku}</td><td>{m.name}</td><td>{formatINR(m.cost)}</td>
                <td>{formatINR(m.price)}</td>
                <td className={m.margin > 0 ? 'text-success' : 'text-danger'}>{formatINR(m.margin)}</td>
                <td className={m.marginPercent >= 15 ? 'text-success' : 'text-warning'}>{m.marginPercent.toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
