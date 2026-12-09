import React, { useState, useEffect } from 'react';

export default function LabelManager() {
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    if (window.api && window.api.getProducts) {
      setProducts(await window.api.getProducts());
    }
  };

  const handleSelect = (product) => {
    if (!selectedProducts.find(p => p.id === product.id)) {
      setSelectedProducts([...selectedProducts, product]);
    }
  };

  const handleRemove = (id) => {
    setSelectedProducts(selectedProducts.filter(p => p.id !== id));
  };

  const generatePDF = async () => {
    if (selectedProducts.length === 0) return alert('Select at least one product');
    if (window.api && window.api.generateLabels) {
      const res = await window.api.generateLabels(selectedProducts, { copies: 1 });
      if (res.success) {
        alert('Labels generated at: ' + res.filepath);
      } else {
        alert('Failed: ' + res.error);
      }
    }
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || (p.barcode && p.barcode.includes(search)));

  return (
    <div className="page-container">
      <h2>Label Printer (A4 PDF)</h2>
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        
        {/* Left: Product Selection */}
        <div className="glass-panel" style={{ flex: 1 }}>
          <h3>Select Products</h3>
          <input 
            type="text" 
            className="glass-input" 
            placeholder="Search by name or barcode..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', marginBottom: '10px' }}
          />
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {filteredProducts.map(p => (
              <div key={p.id} style={{ padding: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{p.name}</strong><br/>
                  <small>{p.barcode || 'No Barcode'} | ₹{p.mrp}</small>
                </div>
                <button className="glass-btn small" onClick={() => handleSelect(p)}>Add</button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Selected Products for Print */}
        <div className="glass-panel" style={{ flex: 1 }}>
          <h3>Selected for Printing</h3>
          {selectedProducts.length === 0 ? (
            <p style={{ opacity: 0.5 }}>No products selected.</p>
          ) : (
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {selectedProducts.map(p => (
                <div key={p.id} style={{ padding: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{p.name}</span>
                  <button className="glass-btn small" style={{ background: 'rgba(255, 71, 87, 0.2)', color: '#ff4757' }} onClick={() => handleRemove(p.id)}>Remove</button>
                </div>
              ))}
            </div>
          )}
          
          {selectedProducts.length > 0 && (
            <button className="glass-btn primary" style={{ width: '100%', marginTop: '20px' }} onClick={generatePDF}>
              Generate A4 PDF Sticker Sheet
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
