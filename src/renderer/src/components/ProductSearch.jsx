import React, { useState, useRef, useEffect } from 'react';

const ProductSearch = ({ onScan }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const search = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      try {
        const res = await window.api.invoke('searchProducts', query);
        setResults(res || []);
        setShowResults(true);
      } catch (err) {
        console.error('Search failed:', err);
      }
    };
    const timer = setTimeout(search, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (product) => {
    onScan({
      ...product,
      price: product.selling_price || product.mrp,
    });
    setQuery('');
    setShowResults(false);
    inputRef.current?.focus();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (results.length > 0) {
      handleSelect(results[0]);
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <form onSubmit={handleSearch} className="product-search glass-panel" style={{ padding: '12px 16px' }}>
        <span className="search-icon" style={{ top: '16px' }}>🔍</span>
        <input 
          ref={inputRef}
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search product or scan barcode..."
          className="glass-input search-input"
        />
      </form>
      {showResults && results.length > 0 && (
        <div className="glass-panel" style={{
          position: 'absolute', top: '100%', left: 0, right: 0, 
          zIndex: 50, marginTop: '8px', padding: 0,
          maxHeight: '300px', overflowY: 'auto'
        }}>
          {results.map(p => (
            <div 
              key={p.id} 
              className="hover-bg"
              onClick={() => handleSelect(p)}
              style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}
            >
              <span>{p.name} {p.barcode ? `(${p.barcode})` : ''}</span>
              <span style={{ fontWeight: 600, color: 'var(--primary-glow)' }}>₹{p.selling_price}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductSearch;
