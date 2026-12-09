import React, { useState, useEffect } from 'react';
import ProductForm from '../components/ProductForm';
import BulkImport from '../components/BulkImport';
import InventoryAdjustModal from '../components/InventoryAdjustModal';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [adjustingProduct, setAdjustingProduct] = useState(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await window.api.invoke('getProducts');
      setProducts(data || []);
    } catch (err) {
      console.error(err);
      setProducts([]);
    }
  };

  const formatINR = (amt) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amt);

  return (
    <div className="page-container">
      <div className="glass-panel header-panel">
        <h2>Product Management</h2>
        <div className="actions">
          <input type="text" className="glass-input" placeholder="Search by name or barcode..." value={search} onChange={e => setSearch(e.target.value)} />
          <button className="glass-button" onClick={() => { setEditingProduct(null); setIsFormOpen(true); }}>+ Add Product</button>
          <button className="glass-button secondary" onClick={() => setIsImportOpen(true)}>Import CSV</button>
        </div>
      </div>
      <div className="glass-panel table-panel">
        <table className="glass-table">
          <thead>
            <tr>
              <th>Barcode</th><th>Name</th><th>Price</th><th>GST %</th><th>Stock</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.filter(p => (p.name || '').toLowerCase().includes((search || '').toLowerCase())).map(p => (
              <tr key={p.id}>
                <td>{p.barcode}</td><td>{p.name}</td><td>{formatINR(p.selling_price || p.price || 0)}</td><td>{p.gst_rate || p.gst || 0}%</td><td>{p.stock_qty || p.stock || 0} {p.unit || 'pcs'}</td>
                <td>
                  <button className="glass-button small" onClick={() => { setEditingProduct(p); setIsFormOpen(true); }} style={{ marginRight: '8px' }}>Edit</button>
                  <button className="glass-button secondary small" onClick={() => setAdjustingProduct(p)}>Adjust Stock</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isFormOpen && <ProductForm product={editingProduct} onClose={() => setIsFormOpen(false)} onSave={loadProducts} />}
      {isImportOpen && <BulkImport onClose={() => setIsImportOpen(false)} onImport={loadProducts} />}
      {adjustingProduct && <InventoryAdjustModal initialProduct={adjustingProduct} onClose={() => setAdjustingProduct(null)} onSave={loadProducts} />}
    </div>
  );
}
