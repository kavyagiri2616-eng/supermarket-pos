import React, { useState, useEffect } from 'react';

export default function CashDrawer() {
  const [session, setSession] = useState(null);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{"id":1, "name":"Admin"}');

  useEffect(() => {
    loadSession();
  }, []);

  const loadSession = async () => {
    try {
      const current = await window.api.invoke('getCurrentSession', { userId: user.id, counterNumber: 1 });
      setSession(current || null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpen = async () => {
    if (!amount) return alert('Enter opening balance');
    try {
      const res = await window.api.invoke('openSession', { 
        userId: user.id, 
        counterNumber: 1, 
        openingBalance: parseFloat(amount) 
      });
      if (res.error) return alert(res.error);
      alert('Shift Opened Successfully!');
      setAmount('');
      loadSession();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleClose = async () => {
    if (!amount) return alert('Enter actual closing cash in drawer');
    try {
      const res = await window.api.invoke('closeSession', { 
        sessionId: session.id, 
        closingBalance: parseFloat(amount),
        notes 
      });
      if (res.error) return alert(res.error);
      alert('Shift Closed and Z-Report Generated!');
      setSession(null);
      setAmount('');
      setNotes('');
    } catch (err) {
      alert(err.message);
    }
  };

  const formatINR = (amt) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amt || 0);

  return (
    <div className="page-container flex-center">
      <div className="glass-panel cash-drawer-panel" style={{ width: '100%', maxWidth: '600px' }}>
        <h2>Cash Drawer Management</h2>
        
        {session ? (
          <div className="session-info">
            <p>Session Started: <strong>{new Date(session.opened_at).toLocaleString()}</strong></p>
            <p>Opening Balance: <strong>{formatINR(session.opening_balance)}</strong></p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', margin: '15px 0', padding: '15px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
              <span>Cash Sales: <strong>{formatINR(session.total_cash_sales)}</strong></span>
              <span>Card Sales: <strong>{formatINR(session.total_card_sales)}</strong></span>
              <span>UPI Sales: <strong>{formatINR(session.total_upi_sales)}</strong></span>
              <span className="highlight" style={{ gridColumn: '1/-1', marginTop: '10px' }}>
                Expected Cash in Drawer: <strong>{formatINR(session.opening_balance + session.total_cash_sales + session.cash_in - session.cash_out)}</strong>
              </span>
            </div>
            
            <div className="drawer-actions mt-4">
              <input className="glass-input" type="number" placeholder="Actual Cash Amount" value={amount} onChange={e => setAmount(e.target.value)} />
              <input className="glass-input" type="text" placeholder="Notes (Optional)" value={notes} onChange={e => setNotes(e.target.value)} style={{ marginTop: '10px' }} />
              <button className="glass-btn" style={{ background: '#ff4b2b', color: 'white', marginTop: '10px', width: '100%' }} onClick={handleClose}>
                Close Shift (Z-Report)
              </button>
            </div>
          </div>
        ) : (
          <div className="session-info">
            <p>No active cash session found.</p>
            <div className="drawer-actions mt-4">
              <input className="glass-input" type="number" placeholder="Opening Balance" value={amount} onChange={e => setAmount(e.target.value)} />
              <button className="glass-btn primary" style={{ marginTop: '10px', width: '100%' }} onClick={handleOpen}>
                Open Session
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
