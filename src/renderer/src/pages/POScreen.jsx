import React, { useState, useEffect } from 'react';

export default function POScreen() {
  const [pos, setPos] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [selectedPo, setSelectedPo] = useState(null);
  
  // New PO State
  const [newPo, setNewPo] = useState({ vendorId: '', expectedDate: '', notes: '', items: [] });
  const [poItem, setPoItem] = useState({ productId: '', qty: 1, unitCost: 0 });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (window.api && window.api.invoke) {
      setPos(await window.api.invoke('getPurchaseOrders') || []);
      setVendors(await window.api.invoke('getVendors') || []);
      setProducts(await window.api.invoke('getProducts') || []);
    }
  };

  const handleAddItem = () => {
    if (!poItem.productId || poItem.qty <= 0) return alert('Invalid item');
    const p = products.find(prod => prod.id.toString() === poItem.productId.toString());
    if (!p) return;
    
    setNewPo({
      ...newPo,
      items: [
        ...newPo.items,
        { 
          productId: p.id, 
          productName: p.name, 
          qty: parseFloat(poItem.qty), 
          unitCost: parseFloat(poItem.unitCost), 
          totalCost: parseFloat(poItem.qty) * parseFloat(poItem.unitCost)
        }
      ]
    });
    setPoItem({ productId: '', qty: 1, unitCost: 0 });
  };

  const handleCreatePo = async (e) => {
    e.preventDefault();
    if (!newPo.vendorId || newPo.items.length === 0) return alert('Select vendor and add items');
    
    const totalAmount = newPo.items.reduce((sum, item) => sum + item.totalCost, 0);
    const poPayload = { ...newPo, totalAmount };
    
    if (window.api && window.api.invoke) {
      const res = await window.api.invoke('createPurchaseOrder', poPayload);
      if (res && res.error) {
        alert(res.error);
      } else {
        setShowCreateModal(false);
        setNewPo({ vendorId: '', expectedDate: '', notes: '', items: [] });
        loadData();
      }
    }
  };

  const openReceiveModal = (po) => {
    // In a real app, you'd fetch PO items here.
    // For this prototype, we'll assume the PO items are attached or we just mock receiving based on what was ordered.
    // Since we don't have a getPoItems IPC yet, let's just do a simple "Receive All" concept.
    alert('Receive functionality requires PO items list. (To be implemented in next step)');
  };

  return (
    <div className="page-container">
      <div className="header-actions" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2>Purchase Orders</h2>
        <button className="glass-btn primary" onClick={() => setShowCreateModal(true)}>+ Create PO</button>
      </div>

      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        <table className="glass-table" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th>PO Number</th>
              <th>Vendor</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Expected Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pos.map(po => (
              <tr key={po.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td>{po.po_number}</td>
                <td>{po.vendor_name}</td>
                <td>₹{po.total_amount.toFixed(2)}</td>
                <td>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '12px',
                    background: po.status === 'received' ? 'rgba(46, 213, 115, 0.2)' : 'rgba(255, 165, 2, 0.2)',
                    color: po.status === 'received' ? '#2ed573' : '#ffa502'
                  }}>
                    {po.status.toUpperCase()}
                  </span>
                </td>
                <td>{po.expected_date || 'N/A'}</td>
                <td>
                  {po.status !== 'received' && (
                    <button className="glass-btn small" onClick={() => openReceiveModal(po)}>Receive Stock</button>
                  )}
                </td>
              </tr>
            ))}
            {pos.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No purchase orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showCreateModal && (
        <div className="modal-overlay">
          <div className="glass-modal" style={{ width: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3>Create Purchase Order</h3>
            
            <div className="form-grid" style={{ marginTop: '20px' }}>
              <div className="glass-input-wrapper">
                <label>Vendor</label>
                <select className="glass-input" value={newPo.vendorId} onChange={e => setNewPo({...newPo, vendorId: e.target.value})}>
                  <option value="">Select Vendor...</option>
                  {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </div>
              <div className="glass-input-wrapper">
                <label>Expected Date</label>
                <input type="date" className="glass-input" value={newPo.expectedDate} onChange={e => setNewPo({...newPo, expectedDate: e.target.value})} />
              </div>
            </div>

            <div className="glass-panel" style={{ marginTop: '20px', padding: '15px' }}>
              <h4>Add Items</h4>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <select className="glass-input" style={{ flex: 2 }} value={poItem.productId} onChange={e => {
                  const p = products.find(x => x.id.toString() === e.target.value);
                  setPoItem({...poItem, productId: e.target.value, unitCost: p ? p.purchase_price : 0});
                }}>
                  <option value="">Select Product...</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <input type="number" placeholder="Qty" className="glass-input" style={{ flex: 1 }} value={poItem.qty} onChange={e => setPoItem({...poItem, qty: e.target.value})} />
                <input type="number" placeholder="Unit Cost" className="glass-input" style={{ flex: 1 }} value={poItem.unitCost} onChange={e => setPoItem({...poItem, unitCost: e.target.value})} />
                <button type="button" className="glass-btn primary" onClick={handleAddItem}>Add</button>
              </div>

              {newPo.items.length > 0 && (
                <table className="glass-table" style={{ width: '100%', marginTop: '15px', fontSize: '14px' }}>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Unit Cost</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {newPo.items.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.productName}</td>
                        <td>{item.qty}</td>
                        <td>₹{item.unitCost.toFixed(2)}</td>
                        <td>₹{item.totalCost.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            
            <div className="form-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button type="button" className="glass-btn" onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button type="button" className="glass-btn primary" onClick={handleCreatePo}>Save Purchase Order</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
