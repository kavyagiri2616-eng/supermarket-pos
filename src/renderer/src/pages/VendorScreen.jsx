import React, { useState, useEffect } from 'react';

export default function VendorScreen() {
  const [vendors, setVendors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newVendor, setNewVendor] = useState({ name: '', contactPerson: '', phone: '', email: '', gstin: '', address: '' });

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    if (window.api && window.api.invoke) {
      const v = await window.api.invoke('getVendors');
      setVendors(v || []);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!newVendor.name) return alert('Name is required');
    
    if (window.api && window.api.invoke) {
      const res = await window.api.invoke('addVendor', newVendor);
      if (res && res.error) {
        alert(res.error);
      } else {
        setShowModal(false);
        setNewVendor({ name: '', contactPerson: '', phone: '', email: '', gstin: '', address: '' });
        loadVendors();
      }
    }
  };

  return (
    <div className="page-container">
      <div className="header-actions" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2>Vendor Management</h2>
        <button className="glass-btn primary" onClick={() => setShowModal(true)}>+ Add Vendor</button>
      </div>

      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        <table className="glass-table" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th>ID</th>
              <th>Name</th>
              <th>Contact Person</th>
              <th>Phone</th>
              <th>GSTIN</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map(v => (
              <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td>{v.id}</td>
                <td>{v.name}</td>
                <td>{v.contact_person}</td>
                <td>{v.phone}</td>
                <td>{v.gstin}</td>
                <td>
                  <span style={{ 
                    padding: '4px 8px', 
                    borderRadius: '12px', 
                    fontSize: '12px',
                    background: v.is_active ? 'rgba(46, 213, 115, 0.2)' : 'rgba(255, 71, 87, 0.2)',
                    color: v.is_active ? '#2ed573' : '#ff4757'
                  }}>
                    {v.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
            {vendors.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No vendors found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="glass-modal" style={{ width: '500px' }}>
            <h3>Add New Vendor</h3>
            <form onSubmit={handleSave} className="form-grid" style={{ marginTop: '20px' }}>
              <div className="glass-input-wrapper">
                <label>Company Name *</label>
                <input required className="glass-input" value={newVendor.name} onChange={e => setNewVendor({...newVendor, name: e.target.value})} />
              </div>
              <div className="glass-input-wrapper">
                <label>Contact Person</label>
                <input className="glass-input" value={newVendor.contactPerson} onChange={e => setNewVendor({...newVendor, contactPerson: e.target.value})} />
              </div>
              <div className="glass-input-wrapper">
                <label>Phone</label>
                <input className="glass-input" value={newVendor.phone} onChange={e => setNewVendor({...newVendor, phone: e.target.value})} />
              </div>
              <div className="glass-input-wrapper">
                <label>Email</label>
                <input type="email" className="glass-input" value={newVendor.email} onChange={e => setNewVendor({...newVendor, email: e.target.value})} />
              </div>
              <div className="glass-input-wrapper">
                <label>GSTIN</label>
                <input className="glass-input" value={newVendor.gstin} onChange={e => setNewVendor({...newVendor, gstin: e.target.value})} />
              </div>
              <div className="glass-input-wrapper" style={{ gridColumn: '1 / -1' }}>
                <label>Address</label>
                <input className="glass-input" value={newVendor.address} onChange={e => setNewVendor({...newVendor, address: e.target.value})} />
              </div>
              
              <div className="form-actions" style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" className="glass-btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="glass-btn primary">Save Vendor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
