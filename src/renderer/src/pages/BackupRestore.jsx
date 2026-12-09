import React, { useState } from 'react';
import '../styles/admin.css';

export default function BackupRestore() {
  const [backups, setBackups] = useState([
    { id: 1, name: 'backup_2023-10-01.db', date: '2023-10-01 23:00', size: '12 MB' },
    { id: 2, name: 'backup_2023-10-02.db', date: '2023-10-02 23:00', size: '12.5 MB' }
  ]);

  const handleCreateBackup = () => {
    const newBackup = {
      id: Date.now(),
      name: `backup_${new Date().toISOString().split('T')[0]}.db`,
      date: new Date().toLocaleString(),
      size: '13 MB'
    };
    setBackups([newBackup, ...backups]);
    if (window.api && window.api.createBackup) window.api.createBackup();
    alert('Backup created successfully!');
  };

  const handleRestore = (name) => {
    if (confirm(`Are you sure you want to restore ${name}? This will overwrite current data.`)) {
      if (window.api && window.api.restoreBackup) window.api.restoreBackup(name);
      alert('Restore process initiated. The application will restart.');
    }
  };

  return (
    <div className="glass-container">
      <div className="flex-row">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Backup & Restore</h1>
        <button className="btn" onClick={handleCreateBackup}>Create New Backup</button>
      </div>

      <div style={{ marginTop: '20px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Ensure you regularly backup your database. You can manually restore from a previous backup below.</p>
        
        <table className="table" style={{ marginTop: '20px' }}>
          <thead>
            <tr>
              <th>File Name</th>
              <th>Date Created</th>
              <th>Size</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {backups.map(b => (
              <tr key={b.id}>
                <td>{b.name}</td>
                <td>{b.date}</td>
                <td>{b.size}</td>
                <td>
                  <button className="btn danger" style={{ padding: '6px 12px' }} onClick={() => handleRestore(b.name)}>Restore</button>
                </td>
              </tr>
            ))}
            {backups.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center' }}>No backups found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
