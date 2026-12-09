import React, { useState, useEffect } from 'react';

export default function CustomerForm({ customer, onClose, onSave }) {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', gstin: '', address: '' });

  useEffect(() => { if (customer) setFormData(customer); }, [customer]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (window.api && window.api.saveCustomer) await window.api.saveCustomer(formData);
    onSave();
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content">
        <h3>{customer ? 'Edit Customer' : 'Add Customer'}</h3>
        <form onSubmit={handleSubmit} className="form-grid">
          <input className="glass-input" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
          <input className="glass-input" name="phone" placeholder="Phone Number (10 digits)" value={formData.phone} onChange={handleChange} required />
          <input className="glass-input" name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} />
          <input className="glass-input" name="gstin" placeholder="GSTIN (Optional)" value={formData.gstin} onChange={handleChange} />
          <textarea className="glass-input col-span-2" name="address" placeholder="Address" value={formData.address} onChange={handleChange} rows="3" />
          <div className="form-actions col-span-2">
            <button type="submit" className="glass-button">Save</button>
            <button type="button" className="glass-button secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
