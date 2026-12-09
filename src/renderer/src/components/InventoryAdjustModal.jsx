import React, { useState } from 'react';

export default function InventoryAdjustModal({ onClose, onSave, initialProduct = null }) {
  const [search, setSearch] = useState('');
  const [product, setProduct] = useState(initialProduct);
  const [newQty, setNewQty] = useState(initialProduct ? (initialProduct.stock_qty || initialProduct.stock || 0) : '');
  const [reason, setReason] = useState('');
  const [results, setResults] = useState([]);

  const user = JSON.parse(localStorage.getItem('user') || '{"id":1, "name":"Admin"}');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search) return;
    if (window.api && window.api.searchProducts) {
      const res = await window.api.searchProducts(search);
      setResults(res || []);
      setProduct(null);
    }
  };

  const handleSelectProduct = (p) => {
    setProduct(p);
    setNewQty(p.stock_qty || p.stock || 0);
    setResults([]);
    setSearch('');
  };

  const handleAdjust = async () => {
    if (newQty === '') return alert('Enter new quantity');
    if (!reason) return alert('Provide a reason for the adjustment');
    if (Number(newQty) === (product.stock_qty || product.stock)) return alert('New quantity is the same as old quantity');

    if (window.api && window.api.adjustInventory) {
      try {
        await window.api.adjustInventory({
          productId: product.id,
          newQty: Number(newQty),
          reason,
          userId: user.id
        });
        alert('Inventory Adjusted Successfully!');
        onSave();
        onClose();
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content" style={{ width: '600px', maxWidth: '90%' }}>
        <h3>Manual Inventory Adjustment</h3>
        <p className="text-secondary" style={{ marginBottom: '16px' }}>
          Manually adjust stock levels for damaged, expired, or lost goods.
        </p>

        {!product ? (
          <div>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="Search Product by Name or Barcode" 
                value={search} 
                onChange={e => setSearch(e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="submit" className="glass-button primary">Search</button>
            </form>

            {results.length > 0 && (
              <div style={{ marginTop: '10px', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                {results.map(p => (
                  <div 
                    key={p.id} 
                    style={{ padding: '10px', borderBottom: '1px solid var(--border-color)', cursor: 'pointer' }}
                    onClick={() => handleSelectProduct(p)}
                    className="hover-bg"
                  >
                    <strong>{p.name}</strong> - Stock: {p.stock_qty || p.stock || 0} (Barcode: {p.barcode})
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="animate-fade-in">
            <h4 style={{ marginBottom: '10px' }}>Adjust Stock: {product.name}</h4>
            
            <div className="form-grid">
              <div className="form-group">
                <label>Current System Stock</label>
                <input type="text" className="glass-input" value={product.stock_qty || product.stock || 0} disabled style={{ opacity: 0.7 }} />
              </div>
              
              <div className="form-group">
                <label>Actual Physical Stock</label>
                <input 
                  type="number" 
                  className="glass-input" 
                  value={newQty} 
                  onChange={e => setNewQty(e.target.value)}
                />
              </div>
              
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Reason for Adjustment</label>
                <input 
                  type="text" 
                  className="glass-input" 
                  placeholder="e.g. Broken in transit, Expired, Inventory Count" 
                  value={reason} 
                  onChange={e => setReason(e.target.value)}
                />
              </div>
            </div>
            
            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="glass-button secondary" onClick={() => setProduct(null)}>Back to Search</button>
              <button className="glass-button primary" onClick={handleAdjust}>Save Adjustment</button>
            </div>
          </div>
        )}
        
        {!product && (
          <div style={{ marginTop: '20px', textAlign: 'right' }}>
            <button className="glass-button secondary" onClick={onClose}>Close</button>
          </div>
        )}
      </div>
    </div>
  );
}
