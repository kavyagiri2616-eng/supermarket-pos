import React, { createContext, useContext, useState, useMemo } from 'react';

const BillingContext = createContext();

export const BillingProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);

  const addItem = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  };

  const clearCart = () => {
    setCart([]);
    setDiscount(0);
  };

  const { subtotal, cgst, sgst, total } = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Simple breakdown for Indian POS context
    const totalGstRate = 0.18; // Default 18% GST for example
    
    // In India POS systems, sometimes price includes GST. Here assuming price is EXCLUSIVE of GST for simplicity.
    const gstAmount = subtotal * totalGstRate;
    const cgst = gstAmount / 2;
    const sgst = gstAmount / 2;
    
    const total = subtotal + cgst + sgst - discount;
    
    return { subtotal, cgst, sgst, total: total > 0 ? total : 0 };
  }, [cart, discount]);

  return (
    <BillingContext.Provider value={{
      cart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      discount,
      setDiscount,
      subtotal,
      cgst,
      sgst,
      total
    }}>
      {children}
    </BillingContext.Provider>
  );
};

export const useBilling = () => useContext(BillingContext);
