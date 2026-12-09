import React, { useState } from 'react';
import '../styles/admin.css';

export default function YearManagement() {
  const [financialYears, setFinancialYears] = useState([
    { id: 'FY22-23', name: '2022-2023', status: 'Archived', dbPath: 'db_22_23.sqlite' },
    { id: 'FY23-24', name: '2023-2024', status: 'Active', dbPath: 'db_23_24.sqlite' }
  ]);

  const handleRotateYear = () => {
    if (confirm("Are you sure you want to close the current financial year and start a new one? This will archive current data.")) {
      alert("New Financial Year created and active year updated!");
    }
  };

  return (
    <div className="glass-container">
      <div className="flex-row">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Financial Year Management</h1>
        <button className="btn" onClick={handleRotateYear}>Start New Financial Year</button>
      </div>

      <div style={{ marginTop: '20px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your financial year databases. Archived years are read-only.</p>
        
        <table className="table" style={{ marginTop: '20px' }}>
          <thead>
            <tr>
              <th>FY ID</th>
              <th>Year</th>
              <th>Status</th>
              <th>Database File</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {financialYears.map(fy => (
              <tr key={fy.id}>
                <td>{fy.id}</td>
                <td>{fy.name}</td>
                <td>
                  <span style={{ 
                    padding: '4px 8px', 
                    borderRadius: '4px', 
                    background: fy.status === 'Active' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(148, 163, 184, 0.2)',
                    color: fy.status === 'Active' ? 'var(--success-color)' : 'var(--text-secondary)'
                  }}>
                    {fy.status}
                  </span>
                </td>
                <td>{fy.dbPath}</td>
                <td>
                  {fy.status === 'Archived' ? (
                    <button className="btn secondary" style={{ padding: '6px 12px' }}>View Read-Only</button>
                  ) : (
                    <button className="btn secondary" style={{ padding: '6px 12px' }} disabled>Current</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
