import React from 'react';
import CartItem from './CartItem';

const Cart = ({ items, onUpdateQty }) => {
  return (
    <div className="cart-container">
      <div className="cart-header">
        <span className="col-name">Item</span>
        <span className="col-qty">Qty</span>
        <span className="col-price">Price</span>
        <span className="col-total">Total</span>
      </div>
      <div className="cart-body">
        {items.length === 0 ? (
          <div className="empty-cart glass-panel">Cart is empty</div>
        ) : (
          items.map(item => (
            <CartItem key={item.id} item={item} onUpdateQty={onUpdateQty} />
          ))
        )}
      </div>
    </div>
  );
};

export default Cart;
