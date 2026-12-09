import React, { useState } from 'react';

export default function BulkImport({ onClose, onImport }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState([]);

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      parseMock(e.dataTransfer.files[0]);
    }
  };
  
  const parseMock = (f) => {
    setPreview([
      { sku: 'IMP-001', name: 'Sample Item 1', price: 100 },
      { sku: 'IMP-002', name: 'Sample Item 2', price: 200 }
    ]);
  };

  const handleUpload = async () => {
    if (window.api && window.api.importProducts) {
      await window.api.importProducts(file.path);
    }
    onImport();
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content">
        <h3>Bulk Import Products</h3>
        <div 
          className="drop-zone glass-panel" 
          onDragOver={(e) => e.preventDefault()} 
          onDrop={handleDrop}
        >
          {file ? <p>{file.name}</p> : <p>Drag & Drop CSV/Excel file here</p>}
        </div>
        {preview.length > 0 && (
          <table className="glass-table preview-table mt-4">
            <thead><tr><th>SKU</th><th>Name</th><th>Price</th></tr></thead>
            <tbody>
              {preview.map((p, i) => <tr key={i}><td>{p.sku}</td><td>{p.name}</td><td>{p.price}</td></tr>)}
            </tbody>
          </table>
        )}
        <div className="form-actions mt-4">
          <button className="glass-button" onClick={handleUpload} disabled={!file}>Import</button>
          <button className="glass-button secondary" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
