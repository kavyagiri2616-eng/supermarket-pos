import React from 'react';

const CartItem = ({ item, onUpdateQty }) => {
  return (
    <div className="cart-item glass-panel">
      <span className="col-name">
        {item.name}
        {item.is_weight_based === 1 && (
          <button 
            className="glass-btn small" 
            style={{ marginLeft: '10px', fontSize: '10px', padding: '2px 5px', background: '#4facfe', color: '#fff' }}
            title="Fetch Weight from Scale"
            onClick={async () => {
              try {
                const res = await window.api.invoke('fetchWeight');
                if (res.success) {
                  onUpdateQty(item.id, res.weight);
                } else {
                  alert(res.error || 'Failed to fetch weight from scale.');
                }
              } catch (err) {
                alert(err.message);
              }
            }}
          >
            ⚖️ Get Wt
          </button>
        )}
      </span>
      <div className="col-qty qty-controls">
        <button className="glass-btn small" onClick={() => onUpdateQty(item.id, item.qty - 1)}>-</button>
        <input 
          className="glass-input" 
          type="number" 
          step="any" 
          value={item.qty} 
          onChange={(e) => onUpdateQty(item.id, parseFloat(e.target.value) || 0)}
          style={{ width: '60px', textAlign: 'center', padding: '2px 5px', height: '24px' }}
        />
        <span style={{ fontSize: '11px', marginLeft: '4px', opacity: 0.8 }}>{item.unit || 'pcs'}</span>
        <button className="glass-btn small" onClick={() => onUpdateQty(item.id, item.qty + 1)}>+</button>
      </div>
      <span className="col-price">₹{item.price.toFixed(2)}</span>
      <span className="col-total">₹{(item.price * item.qty).toFixed(2)}</span>
    </div>
  );
};

export default CartItem;
