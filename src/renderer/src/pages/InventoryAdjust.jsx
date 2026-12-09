import React, { useState } from 'react';
import '../styles/admin.css';

export default function InventoryAdjust() {
  const [search, setSearch] = useState('');
  const [product, setProduct] = useState(null);
  const [newQty, setNewQty] = useState('');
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
    setNewQty(p.stock_qty);
    setResults([]);
    setSearch('');
  };

  const handleAdjust = async () => {
    if (newQty === '') return alert('Enter new quantity');
    if (!reason) return alert('Provide a reason for the adjustment');
    if (Number(newQty) === product.stock_qty) return alert('New quantity is the same as old quantity');

    if (window.api && window.api.adjustInventory) {
      try {
        await window.api.adjustInventory({
          productId: product.id,
          newQty: Number(newQty),
          reason,
          userId: user.id
        });
        alert('Inventory Adjusted Successfully!');
        setProduct(null);
        setNewQty('');
        setReason('');
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Manual Inventory Adjustment</h1>
      
      <div className="glass-panel" style={{ marginBottom: '24px', maxWidth: '600px' }}>
        <p className="text-secondary" style={{ marginBottom: '16px' }}>
          Use this to manually adjust stock levels for damaged, expired, or lost goods without needing a Purchase Order.
        </p>
        
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="text" 
            className="glass-input" 
            placeholder="Search Product by Name or Barcode" 
            value={search} 
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="submit" className="glass-btn primary">Search</button>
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
                <strong>{p.name}</strong> - Stock: {p.stock_qty} (Barcode: {p.barcode})
              </div>
            ))}
          </div>
        )}
      </div>

      {product && (
        <div className="glass-panel animate-fade-in" style={{ maxWidth: '600px' }}>
          <h3>Adjust Stock: {product.name}</h3>
          
          <div className="grid-2" style={{ marginTop: '20px' }}>
            <div className="form-group">
              <label>Current System Stock</label>
              <input type="text" className="glass-input" value={product.stock_qty} disabled style={{ opacity: 0.7 }} />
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
          
          <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button className="glass-btn" onClick={() => setProduct(null)}>Cancel</button>
            <button className="glass-btn primary" onClick={handleAdjust}>Save Adjustment</button>
          </div>
        </div>
      )}
    </div>
  );
}
