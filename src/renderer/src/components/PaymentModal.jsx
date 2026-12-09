import React, { useState } from 'react';
import UPIQRCode from './UPIQRCode';

const PaymentModal = ({ total, onFinalize, onClose }) => {
  const [activeTab, setActiveTab] = useState('Cash');
  const [tendered, setTendered] = useState(total);
  const [billType, setBillType] = useState('B2C');
  const [customerGstin, setCustomerGstin] = useState('');
  const [isInterState, setIsInterState] = useState(false);
  const [splitAmounts, setSplitAmounts] = useState({ cash: 0, card: 0, upi: 0 });

  const handleFinalize = () => {
    if (billType === 'B2B' && !customerGstin) {
      alert('Please enter Customer GSTIN for B2B billing.');
      return;
    }
    
    let finalPaymentMode = activeTab === 'Split Payment' ? 'split' : activeTab.toLowerCase();
    
    if (finalPaymentMode === 'split') {
      const splitTotal = Object.values(splitAmounts).reduce((a, b) => a + (parseFloat(b) || 0), 0);
      if (Math.abs(splitTotal - total) > 0.01) {
        alert(`Split total (₹${splitTotal.toFixed(2)}) must equal Bill Total (₹${total.toFixed(2)}).`);
        return;
      }
    }

    onFinalize({
      paymentMode: finalPaymentMode,
      cashReceived: activeTab === 'Cash' ? tendered : (activeTab === 'Split Payment' ? (parseFloat(splitAmounts.cash) || 0) : total),
      paymentDetails: activeTab === 'Split Payment' ? splitAmounts : {},
      billType,
      customerGstin: billType === 'B2B' ? customerGstin : null,
      isInterState
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel payment-modal" style={{ minWidth: '500px' }}>
        <h2>Complete Payment</h2>
        <h1 className="payment-total">₹{total.toFixed(2)}</h1>
        
        <div className="form-grid" style={{ marginBottom: '20px' }}>
          <div className="glass-input-wrapper">
            <label>Bill Type:</label>
            <select className="glass-input" value={billType} onChange={e => setBillType(e.target.value)}>
              <option value="B2C">B2C</option>
              <option value="B2B">B2B</option>
            </select>
          </div>
          {billType === 'B2B' && (
            <div className="glass-input-wrapper">
              <label>Customer GSTIN:</label>
              <input type="text" className="glass-input" value={customerGstin} onChange={e => setCustomerGstin(e.target.value)} />
            </div>
          )}
          <div className="glass-input-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input type="checkbox" id="inter-state" checked={isInterState} onChange={e => setIsInterState(e.target.checked)} />
            <label htmlFor="inter-state">Inter-State Supply (IGST)</label>
          </div>
        </div>

        <div className="payment-tabs">
          {['Cash', 'Card', 'UPI', 'Split Payment'].map(tab => (
            <button 
              key={tab} 
              className={`glass-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="payment-body">
          {activeTab === 'Cash' && (
            <div className="cash-input" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label>Tendered Amount (₹):</label>
              <input 
                type="number" 
                className="glass-input" 
                value={tendered}
                onChange={e => setTendered(parseFloat(e.target.value) || 0)}
              />
            </div>
          )}
          {activeTab === 'Card' && <div className="card-input">Awaiting Card Swipe/Dip...</div>}
          {activeTab === 'UPI' && <UPIQRCode vpa="supermarket@upi" amount={total} />}
          {activeTab === 'Split Payment' && (
            <div className="split-input form-grid" style={{ gap: '15px' }}>
              <div className="glass-input-wrapper">
                <label>Cash (₹):</label>
                <input 
                  type="number" 
                  className="glass-input" 
                  value={splitAmounts.cash}
                  onChange={e => setSplitAmounts({ ...splitAmounts, cash: e.target.value })}
                />
              </div>
              <div className="glass-input-wrapper">
                <label>Card (₹):</label>
                <input 
                  type="number" 
                  className="glass-input" 
                  value={splitAmounts.card}
                  onChange={e => setSplitAmounts({ ...splitAmounts, card: e.target.value })}
                />
              </div>
              <div className="glass-input-wrapper">
                <label>UPI (₹):</label>
                <input 
                  type="number" 
                  className="glass-input" 
                  value={splitAmounts.upi}
                  onChange={e => setSplitAmounts({ ...splitAmounts, upi: e.target.value })}
                />
              </div>
              {parseFloat(splitAmounts.upi) > 0 && (
                <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'center' }}>
                  <UPIQRCode vpa="supermarket@upi" amount={parseFloat(splitAmounts.upi)} />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button className="glass-btn" onClick={onClose}>Cancel</button>
          <button className="glass-btn primary" onClick={handleFinalize}>Finalize</button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
