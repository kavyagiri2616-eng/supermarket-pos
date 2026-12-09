import React from 'react';

export default function HeldBillsModal({ bills, onClose, onResume }) {
  const handleResume = async (id) => {
    try {
      const res = await window.api.invoke('resumeBill', id);
      if (res && res.cartItems) {
        onResume(res.cartItems);
      } else {
        alert(res?.error || 'Failed to resume bill');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content" style={{ width: '600px' }}>
        <h3>Held Bills</h3>
        <div style={{ maxHeight: '400px', overflowY: 'auto', marginTop: '15px' }}>
          {bills.length === 0 ? (
            <p>No held bills found.</p>
          ) : (
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Time Held</th>
                  <th>Notes</th>
                  <th>Items</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bills.map(b => (
                  <tr key={b.id}>
                    <td>{new Date(b.held_at).toLocaleString()}</td>
                    <td>{b.notes || '-'}</td>
                    <td>{JSON.parse(b.cart_data || '[]').length} items</td>
                    <td>
                      <button className="glass-button small" onClick={() => handleResume(b.id)}>Resume</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="form-actions" style={{ marginTop: '20px' }}>
          <button type="button" className="glass-button secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
