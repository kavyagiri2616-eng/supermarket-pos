import React, { useState, useEffect } from 'react';

export default function ProductForm({ product, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '', barcode: '', sku: '', hsn_code: '', selling_price: 0, mrp: 0, purchase_price: 0, 
    gst_rate: 0, stock_qty: 0, reorder_level: 10, expiry_date: '',
    unit: 'pcs', category_id: null, cess_rate: 0, is_weight_based: 0
  });

  useEffect(() => {
    if (product) setFormData(product);
  }, [product]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Ensure MRP has a value (default to selling_price if empty)
    const dataToSave = { ...formData };
    if (!dataToSave.mrp) dataToSave.mrp = dataToSave.selling_price;
    if (!dataToSave.category_id) dataToSave.category_id = null; // or a default category

    if (window.api && window.api.saveProduct) {
      const res = await window.api.saveProduct(dataToSave);
      if (res && res.error) {
        alert('Error saving product: ' + res.error);
        return;
      }
    }
    onSave();
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content">
        <h3>{product ? 'Edit Product' : 'Add Product'}</h3>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label>Product Name</label>
            <input className="glass-input" name="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Barcode (Auto-generated if empty)</label>
            <input className="glass-input" name="barcode" placeholder="Scan or leave blank" value={formData.barcode} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Selling Price (INR)</label>
            <input className="glass-input" name="selling_price" type="number" step="0.01" value={formData.selling_price || 0} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Cost Price (INR)</label>
            <input className="glass-input" name="purchase_price" type="number" step="0.01" value={formData.purchase_price || 0} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>GST %</label>
            <input className="glass-input" name="gst_rate" type="number" step="0.1" value={formData.gst_rate || 0} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Current Stock</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input className="glass-input" name="stock_qty" type="number" step="any" value={formData.stock_qty || 0} onChange={handleChange} style={{ flex: 1 }} />
              <select className="glass-input" name="unit" value={formData.unit || 'pcs'} onChange={handleChange} style={{ width: '100px' }}>
                <option value="pcs">pcs</option>
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="litre">litre</option>
                <option value="ml">ml</option>
                <option value="dozen">dozen</option>
                <option value="pack">pack</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Reorder Level</label>
            <input className="glass-input" name="reorder_level" type="number" value={formData.reorder_level || 10} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Expiry Date</label>
            <input className="glass-input" name="expiry_date" type="date" value={formData.expiry_date || ''} onChange={handleChange} />
          </div>
          <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
            <button type="submit" className="glass-button primary">Save</button>
            <button type="button" className="glass-button secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
