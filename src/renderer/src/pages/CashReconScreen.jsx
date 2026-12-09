import React, { useState, useEffect } from 'react';
import '../styles/admin.css';

export default function CashReconScreen() {
  const [activeTab, setActiveTab] = useState('reconcile'); // reconcile | approvals
  const [session, setSession] = useState(null);
  const [actualCash, setActualCash] = useState('');
  const [notes, setNotes] = useState('');
  
  const [reconciliations, setReconciliations] = useState([]);

  const user = JSON.parse(localStorage.getItem('user') || '{"id":1, "name":"Admin", "role":"admin"}');

  useEffect(() => {
    if (activeTab === 'reconcile') {
      loadSession();
    } else {
      loadApprovals();
    }
  }, [activeTab]);

  const loadSession = async () => {
    if (window.api && window.api.getCurrentSession) {
      const current = await window.api.getCurrentSession({ userId: user.id, counterNumber: 1 });
      setSession(current);
    }
  };

  const loadApprovals = async () => {
    if (window.api && window.api.getReconciliations) {
      const data = await window.api.getReconciliations('pending');
      setReconciliations(data);
    }
  };

  const handleSubmitRecon = async () => {
    if (actualCash === '') return alert('Enter actual cash counted');
    if (window.api && window.api.closeSession) {
      try {
        await window.api.closeSession({
          sessionId: session.id,
          closingBalance: Number(actualCash),
          notes
        });
        alert('Session Closed & Reconciliation Submitted!');
        setSession(null);
        setActualCash('');
        setNotes('');
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
  };

  const handleApprove = async (id, status) => {
    if (window.api && window.api.approveReconciliation) {
      try {
        await window.api.approveReconciliation({
          id,
          status,
          notes: 'Reviewed by admin',
          approvedBy: user.id
        });
        alert(`Reconciliation ${status.toUpperCase()}!`);
        loadApprovals();
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Daily Cash Reconciliation</h1>
      
      {user.role === 'admin' && (
        <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
          <button 
            className={`glass-btn ${activeTab === 'reconcile' ? 'primary' : ''}`} 
            onClick={() => setActiveTab('reconcile')}
          >
            My Drawer
          </button>
          <button 
            className={`glass-btn ${activeTab === 'approvals' ? 'primary' : ''}`} 
            onClick={() => setActiveTab('approvals')}
          >
            Manager Approvals
          </button>
        </div>
      )}

      {activeTab === 'reconcile' && (
        <div className="glass-panel" style={{ maxWidth: '600px' }}>
          {!session ? (
            <div>
              <h3>No Active Shift</h3>
              <p className="text-secondary">You don't have an open cash drawer session.</p>
              {/* Optional: Add open session button here if needed */}
              <button className="glass-btn primary" onClick={async () => {
                if (window.api && window.api.openSession) {
                  await window.api.openSession({ userId: user.id, counterNumber: 1, openingBalance: 0 });
                  loadSession();
                }
              }}>Open Shift</button>
            </div>
          ) : (
            <div>
              <h3>Close Register</h3>
              <div className="grid-2" style={{ marginTop: '20px', gap: '20px' }}>
                <div className="form-group">
                  <label>Opening Balance</label>
                  <input type="text" className="glass-input" value={`₹${session.opening_balance.toFixed(2)}`} disabled />
                </div>
                <div className="form-group">
                  <label>Total Cash Sales</label>
                  <input type="text" className="glass-input" value={`₹${session.total_cash_sales.toFixed(2)}`} disabled />
                </div>
                
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Expected Cash in Drawer</label>
                  <input type="text" className="glass-input" value={`₹${(session.opening_balance + session.total_cash_sales + session.cash_in - session.cash_out).toFixed(2)}`} disabled style={{ fontSize: '20px', fontWeight: 'bold' }} />
                </div>

                <div className="form-group">
                  <label>Actual Cash Counted</label>
                  <input type="number" className="glass-input" value={actualCash} onChange={e => setActualCash(e.target.value)} placeholder="0.00" />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Notes / Variance Explanation</label>
                  <input type="text" className="glass-input" value={notes} onChange={e => setNotes(e.target.value)} placeholder="If variance, explain why..." />
                </div>
              </div>
              <div style={{ marginTop: '24px', textAlign: 'right' }}>
                <button className="glass-btn primary" onClick={handleSubmitRecon}>Submit Reconciliation & Close Shift</button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'approvals' && (
        <div className="glass-panel">
          <h3>Pending Cash Reconciliations</h3>
          {reconciliations.length === 0 ? (
            <p className="text-secondary" style={{ marginTop: '20px' }}>No pending reconciliations.</p>
          ) : (
            <table className="admin-table" style={{ marginTop: '20px' }}>
              <thead>
                <tr>
                  <th>Cashier</th>
                  <th>Counter</th>
                  <th>Expected</th>
                  <th>Actual Counted</th>
                  <th>Variance</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reconciliations.map(r => (
                  <tr key={r.id}>
                    <td>{r.submitted_by_name}</td>
                    <td>{r.counter_number}</td>
                    <td>₹{r.expected_cash.toFixed(2)}</td>
                    <td>₹{r.actual_cash.toFixed(2)}</td>
                    <td style={{ color: r.variance !== 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 'bold' }}>
                      ₹{r.variance.toFixed(2)}
                    </td>
                    <td>{r.notes || '-'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button className="glass-btn small primary" onClick={() => handleApprove(r.id, 'approved')}>Approve</button>
                        <button className="glass-btn small" onClick={() => handleApprove(r.id, 'rejected')} style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
