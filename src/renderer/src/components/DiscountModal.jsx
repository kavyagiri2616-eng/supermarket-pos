import React, { useState } from 'react';

const DiscountModal = ({ onClose, onApply }) => {
  const [type, setType] = useState('flat'); // flat, percentage, coupon
  const [value, setValue] = useState('');

  const handleApply = () => {
    if (onApply) onApply({ type, value });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel discount-modal">
        <h2>Apply Discount</h2>
        <div className="discount-types">
          <label><input type="radio" checked={type === 'flat'} onChange={() => setType('flat')} /> Flat Amount (₹)</label>
          <label><input type="radio" checked={type === 'percentage'} onChange={() => setType('percentage')} /> Percentage (%)</label>
          <label><input type="radio" checked={type === 'coupon'} onChange={() => setType('coupon')} /> Coupon Code</label>
        </div>
        
        <div className="input-group">
          <label>{type === 'coupon' ? 'Code' : 'Value'}</label>
          <input 
            type={type === 'coupon' ? 'text' : 'number'}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="glass-input"
          />
        </div>

        <div className="modal-actions">
          <button className="glass-btn" onClick={onClose}>Cancel</button>
          <button className="glass-btn primary" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};

export default DiscountModal;
