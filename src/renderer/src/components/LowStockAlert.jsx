import React, { useState, useEffect } from 'react';

export default function LowStockAlert() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    if (window.api && window.api.getLowStock) {
      setAlerts(await window.api.getLowStock());
    } else {
      setAlerts([{ id: 1, name: 'Aashirvaad Atta 5kg', stock: 2, reorderLevel: 10 }]);
    }
  };

  return (
    <div className="glass-panel dashboard-card warning">
      <h3>Low Stock Alerts</h3>
      <ul className="alert-list">
        {alerts.length === 0 ? <li>All stocks look good!</li> : alerts.map(a => (
          <li key={a.id}>
            <span>{a.name}</span>
            <span className="badge">Stock: {a.stock} (Min: {a.reorderLevel})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
