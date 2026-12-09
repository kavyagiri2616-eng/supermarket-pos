import React, { useState } from 'react';
import '../styles/admin.css';

export default function ReturnsScreen() {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [bill, setBill] = useState(null);
  const [returnItems, setReturnItems] = useState({});
  const [reason, setReason] = useState('');
  
  const user = JSON.parse(localStorage.getItem('user') || '{"id":1, "name":"Admin"}');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!invoiceNumber) return;
    
    if (window.api && window.api.getBillByInvoiceNumber) {
      const b = await window.api.getBillByInvoiceNumber(invoiceNumber);
      if (b) {
        setBill(b);
        const initialReturn = {};
        b.items.forEach(item => {
          initialReturn[item.id] = { ...item, returnQty: 0 };
        });
        setReturnItems(initialReturn);
      } else {
        alert('Invoice not found');
        setBill(null);
      }
    }
  };

  const handleQtyChange = (itemId, qty) => {
    const maxQty = bill.items.find(i => i.id === itemId).quantity;
    if (qty < 0 || qty > maxQty) return;
    
    setReturnItems({
      ...returnItems,
      [itemId]: { ...returnItems[itemId], returnQty: qty }
    });
  };

  const calculateTotalRefund = () => {
    return Object.values(returnItems).reduce((sum, item) => {
      // Refund value is proportional to the total_with_tax
      const originalItem = bill.items.find(i => i.id === item.id);
      const unitPrice = originalItem.total_with_tax / originalItem.quantity;
      return sum + (unitPrice * item.returnQty);
    }, 0);
  };

  const handleProcessReturn = async () => {
    const totalRefund = calculateTotalRefund();
    if (totalRefund <= 0) return alert('Select at least one item to return');
    if (!reason) return alert('Provide a reason for the return');

    const itemsToReturn = Object.values(returnItems)
      .filter(i => i.returnQty > 0)
      .map(i => {
        const originalItem = bill.items.find(oi => oi.id === i.id);
        const unitPrice = originalItem.total_with_tax / originalItem.quantity;
        return {
          product_id: i.product_id,
          returnQty: i.returnQty,
          refundValue: unitPrice * i.returnQty
        };
      });

    if (window.api && window.api.processReturn) {
      try {
        await window.api.processReturn({
          billId: bill.id,
          returnItems: itemsToReturn,
          refundAmount: totalRefund,
          refundMode: 'cash',
          reason,
          userId: user.id
        });
        alert(`Return Processed! Refund Amount: ₹${totalRefund.toFixed(2)}`);
        setBill(null);
        setInvoiceNumber('');
        setReason('');
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Process Returns & Exchanges</h1>
      
      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="text" 
            className="glass-input" 
            placeholder="Scan or Enter Invoice Number (e.g. INV/2425/000001)" 
            value={invoiceNumber} 
            onChange={e => setInvoiceNumber(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="submit" className="glass-btn primary">Search Invoice</button>
        </form>
      </div>

      {bill && (
        <div className="glass-panel animate-fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
              <h3>Invoice: {bill.invoice_number}</h3>
              <p className="text-secondary">Date: {new Date(bill.created_at).toLocaleString()}</p>
              <p className="text-secondary">Original Total: ₹{bill.grand_total.toFixed(2)}</p>
            </div>
            {bill.status === 'CANCELLED' && (
              <div style={{ color: 'var(--danger)', fontWeight: 'bold' }}>THIS BILL IS CANCELLED</div>
            )}
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty Purchased</th>
                <th>Price Paid</th>
                <th>Return Qty</th>
                <th>Refund Amt</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map(item => {
                const ret = returnItems[item.id];
                const unitPrice = item.total_with_tax / item.quantity;
                const refundAmt = unitPrice * ret.returnQty;
                return (
                  <tr key={item.id}>
                    <td>
                      <div><strong>{item.name}</strong></div>
                      <div className="text-secondary" style={{ fontSize: '12px' }}>{item.barcode}</div>
                    </td>
                    <td>{item.quantity}</td>
                    <td>₹{item.total_with_tax.toFixed(2)}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <button className="glass-btn small" onClick={() => handleQtyChange(item.id, ret.returnQty - 1)} disabled={ret.returnQty <= 0}>-</button>
                        <span>{ret.returnQty}</span>
                        <button className="glass-btn small" onClick={() => handleQtyChange(item.id, ret.returnQty + 1)} disabled={ret.returnQty >= item.quantity}>+</button>
                      </div>
                    </td>
                    <td style={{ fontWeight: 'bold', color: refundAmt > 0 ? 'var(--danger)' : 'inherit' }}>
                      ₹{refundAmt.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '16px' }}>
            <div style={{ width: '300px' }}>
              <label className="text-secondary" style={{ display: 'block', marginBottom: '8px' }}>Reason for Return</label>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="e.g. Damaged, Defective" 
                value={reason} 
                onChange={e => setReason(e.target.value)}
              />
            </div>
            
            <div style={{ fontSize: '20px' }}>
              Total Refund: <strong style={{ color: 'var(--danger)', fontSize: '28px' }}>₹{calculateTotalRefund().toFixed(2)}</strong>
            </div>
            
            <button 
              className="glass-btn primary" 
              style={{ width: '300px', height: '50px', fontSize: '16px' }}
              onClick={handleProcessReturn}
              disabled={bill.status === 'CANCELLED' || calculateTotalRefund() <= 0}
            >
              Process Return to Cash
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
