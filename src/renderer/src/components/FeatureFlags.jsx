import React, { useState } from 'react';

export default function FeatureFlags() {
  const [flags, setFlags] = useState({
    billing: [
      { id: 'quick_bill', name: 'Quick Billing Mode', enabled: true },
      { id: 'loyalty', name: 'Loyalty Points System', enabled: false },
    ],
    inventory: [
      { id: 'auto_reorder', name: 'Auto Reorder Alerts', enabled: true },
      { id: 'batch_tracking', name: 'Batch & Expiry Tracking', enabled: true },
    ],
    integration: [
      { id: 'upi_payment', name: 'Dynamic UPI QR', enabled: false },
      { id: 'sms_receipts', name: 'SMS Receipts', enabled: false },
    ]
  });

  const toggleFlag = (category, index) => {
    const newFlags = { ...flags };
    newFlags[category][index].enabled = !newFlags[category][index].enabled;
    setFlags(newFlags);
  };

  const saveFlags = async () => {
    if (window.api && window.api.saveFlags) {
      await window.api.saveFlags(flags);
    }
    alert('Feature flags updated!');
  };

  return (
    <div>
      <div className="flex-row">
        <h2>Feature Flags</h2>
        <button className="btn" onClick={saveFlags}>Apply Changes</button>
      </div>
      
      <div className="grid-2">
        {Object.entries(flags).map(([category, categoryFlags]) => (
          <div key={category} className="glass-container" style={{ marginBottom: 0 }}>
            <h3 style={{ textTransform: 'capitalize', marginTop: 0 }}>{category} Features</h3>
            {categoryFlags.map((flag, index) => (
              <div key={flag.id} className="flex-row" style={{ marginBottom: '10px' }}>
                <span>{flag.name}</span>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={flag.enabled} 
                    onChange={() => toggleFlag(category, index)} 
                  />
                  <span className="slider"></span>
                </label>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
