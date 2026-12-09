import React from 'react';

const ColorPicker = ({ value, onChange, label }) => {
  return (
    <div className="color-picker-container glass-panel">
      {label && <label className="color-picker-label">{label}</label>}
      <div className="color-picker-wrapper">
        <input 
          type="color" 
          value={value} 
          onChange={(e) => onChange(e.target.value)} 
          className="color-input"
        />
        <span className="color-value">{value}</span>
      </div>
    </div>
  );
};

export default ColorPicker;
