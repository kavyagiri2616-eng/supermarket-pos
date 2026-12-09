import React, { useState, useEffect } from 'react';
import '../styles/admin.css';

export default function StoreSettings() {
  const [activeTab, setActiveTab] = useState('details');
  const [storeData, setStoreData] = useState({
    storeName: '',
    address: '',
    gstin: '',
    fssai: '',
    upiId: '',
    phone: ''
  });
  
  const [featureFlags, setFeatureFlags] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (window.api && window.api.getFeatureFlags) {
      const flags = await window.api.getFeatureFlags();
      setFeatureFlags(flags);
    }
  };

  const handleChange = (e) => {
    setStoreData({ ...storeData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (window.api && window.api.saveStoreSettings) {
      await window.api.saveStoreSettings(storeData);
    }
    alert('Store Settings Saved!');
  };

  const handleToggleFeature = async (key, currentStatus) => {
    if (window.api && window.api.updateFeatureFlag) {
      const newStatus = currentStatus === 1 ? 0 : 1;
      await window.api.updateFeatureFlag({ key, enabled: newStatus });
      // Update local state
      setFeatureFlags(prev => prev.map(f => f.feature_key === key ? { ...f, is_enabled: newStatus } : f));
      window.dispatchEvent(new Event('featureFlagsChanged'));
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Store Settings</h1>
      
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
        <button 
          className={`glass-btn ${activeTab === 'details' ? 'primary' : ''}`} 
          onClick={() => setActiveTab('details')}
        >
          Store Details
        </button>
        <button 
          className={`glass-btn ${activeTab === 'features' ? 'primary' : ''}`} 
          onClick={() => setActiveTab('features')}
        >
          Feature Modules
        </button>
      </div>

      {activeTab === 'details' && (
        <div className="glass-panel">
          <form onSubmit={handleSave} className="grid-2">
            <div>
              <div className="form-group">
                <label>Store Name</label>
                <input type="text" name="storeName" value={storeData.storeName} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea name="address" value={storeData.address} onChange={handleChange} 
                  style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', boxSizing: 'border-box', minHeight: '100px' }}
                />
              </div>
              <div className="form-group">
                <label>Contact Phone</label>
                <input type="text" name="phone" value={storeData.phone} onChange={handleChange} />
              </div>
            </div>
            <div>
              <div className="form-group">
                <label>GSTIN</label>
                <input type="text" name="gstin" value={storeData.gstin} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>FSSAI License No.</label>
                <input type="text" name="fssai" value={storeData.fssai} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>UPI ID (For QR Payments)</label>
                <input type="text" name="upiId" value={storeData.upiId} onChange={handleChange} />
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
              <button type="submit" className="glass-btn primary">Save Store Settings</button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'features' && (
        <div className="glass-panel">
          <h3>Enable / Disable Modules</h3>
          <p style={{ opacity: 0.7, marginBottom: '20px' }}>Turn off features you don't need to keep the UI clean for your cashiers.</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {featureFlags.map(feature => (
              <div key={feature.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: 'rgba(0,0,0,0.1)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: '16px' }}>{feature.feature_name}</strong>
                  <span style={{ fontSize: '13px', opacity: 0.6 }}>{feature.description || feature.category}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={feature.is_enabled === 1}
                      onChange={() => handleToggleFeature(feature.feature_key, feature.is_enabled)}
                    />
                    <span className="slider"></span>
                  </label>
                  <span style={{ minWidth: '70px', fontWeight: '600', color: feature.is_enabled === 1 ? 'var(--success-color)' : 'var(--text-muted)' }}>
                    {feature.is_enabled === 1 ? 'ENABLED' : 'DISABLED'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
