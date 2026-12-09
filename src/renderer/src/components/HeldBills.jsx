import React from 'react';

const HeldBills = ({ bills, onResume }) => {
  return (
    <div className="held-bills-container glass-panel">
      <h3>Parked Bills</h3>
      {bills && bills.length > 0 ? (
        <ul className="held-bills-list">
          {bills.map(bill => (
            <li key={bill.id} className="held-bill-item glass-panel">
              <span>{bill.customerName || 'Walk-in'}</span>
              <span>₹{bill.total.toFixed(2)}</span>
              <button className="glass-btn small" onClick={() => onResume(bill)}>Resume</button>
            </li>
          ))}
        </ul>
      ) : (
        <p>No parked bills.</p>
      )}
    </div>
  );
};

export default HeldBills;
