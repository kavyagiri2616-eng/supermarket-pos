import React, { useState, useEffect, useCallback } from 'react';
import ProductSearch from '../components/ProductSearch';
import Cart from '../components/Cart';
import PaymentModal from '../components/PaymentModal';
import KeyboardShortcutBar from '../components/KeyboardShortcutBar';
import DiscountModal from '../components/DiscountModal';
import HeldBillsModal from '../components/HeldBillsModal';
import CameraScanner from '../components/CameraScanner';

const BillingScreen = () => {
  const [cartItems, setCartItems] = useState([]);
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const [isDiscountModalOpen, setDiscountModalOpen] = useState(false);
  const [isCameraOpen, setCameraOpen] = useState(false);
  
  const handleScan = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const handleUpdateQty = (id, newQty) => {
    if (newQty <= 0) {
      setCartItems(prev => prev.filter(item => item.id !== id));
      return;
    }
    setCartItems(prev => prev.map(item => item.id === id ? { ...item, qty: newQty } : item));
  };

  const calculateTotals = () => {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const gst = subtotal * 0.18; // 18% GST example
    const total = subtotal + gst;
    return { subtotal, gst, total };
  };

  const [isHeldBillsModalOpen, setHeldBillsModalOpen] = useState(false);
  const [heldBills, setHeldBills] = useState([]);

  const loadHeldBills = async () => {
    const bills = await window.api.invoke('getHeldBills');
    setHeldBills(bills);
  };

  const handleHoldBill = async () => {
    if (cartItems.length === 0) return alert('Cart is empty!');
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : {};
    const res = await window.api.invoke('holdBill', { cartItems, heldBy: user.id || 1 });
    if (res && res > 0) {
      alert('Bill held successfully!');
      setCartItems([]);
    } else {
      alert('Failed to hold bill');
    }
  };

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'F2') { e.preventDefault(); setPaymentModalOpen(true); }
    if (e.key === 'F3') { e.preventDefault(); setDiscountModalOpen(true); }
    if (e.key === 'F8') { e.preventDefault(); handleHoldBill(); }
    if (e.key === 'F10') { e.preventDefault(); loadHeldBills().then(() => setHeldBillsModalOpen(true)); }
  }, [cartItems]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const shortcuts = [
    { key: 'F2', label: 'Pay' },
    { key: 'F3', label: 'Discount' },
    { key: 'F8', label: 'Hold Bill' },
    { key: 'F10', label: 'Resume Bill' },
  ];

  const { subtotal, gst, total } = calculateTotals();

  const [quickProducts, setQuickProducts] = useState([]);

  useEffect(() => {
    const fetchQuickProducts = async () => {
      const allProducts = await window.api.invoke('getProducts');
      // Show products without barcode first, or just first 12 products
      const quick = allProducts.filter(p => !p.barcode).slice(0, 12);
      if (quick.length === 0) {
        setQuickProducts(allProducts.slice(0, 12));
      } else {
        setQuickProducts(quick);
      }
    };
    fetchQuickProducts();
  }, []);

  return (
    <div className="billing-screen">
      <div className="billing-main split-layout">
        <div className="billing-left glass-panel w-60">
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '15px' }}>
            <div style={{ flex: 1 }}>
              <ProductSearch onScan={handleScan} />
            </div>
            <button className="glass-btn" style={{ height: '48px', padding: '0 20px', whiteSpace: 'nowrap' }} onClick={() => setCameraOpen(true)}>📷 Webcam Scan</button>
          </div>
          <Cart items={cartItems} onUpdateQty={handleUpdateQty} />
        </div>
        <div className="billing-right glass-panel w-40">
          <div className="billing-summary glass-panel">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>GST (18%)</span>
              <span>₹{gst.toFixed(2)}</span>
            </div>
            <div className="summary-row total-row">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>
          <div className="billing-actions">
            <button className="glass-btn action-btn" onClick={() => setDiscountModalOpen(true)}>Discount (F3)</button>
            <button className="glass-btn action-btn pay-btn" onClick={() => {
              if (cartItems.length === 0) {
                alert('Cart is empty!');
                return;
              }
              setPaymentModalOpen(true);
            }}>Pay (F2)</button>
          </div>
        </div>
      </div>
      
      {isPaymentModalOpen && (
        <PaymentModal 
          total={total} 
          onClose={() => setPaymentModalOpen(false)} 
          onFinalize={async (paymentDetails) => {
            try {
              const userStr = localStorage.getItem('user');
              const user = userStr ? JSON.parse(userStr) : {};
              const bill = {
                cartItems,
                paymentMode: paymentDetails.paymentMode,
                paymentDetails: paymentDetails.paymentDetails,
                cashReceived: paymentDetails.cashReceived,
                customerId: null, // For future implementation
                customerGstin: paymentDetails.customerGstin,
                billType: paymentDetails.billType,
                isInterState: paymentDetails.isInterState,
                cashierId: user.id || 1,
                counterNumber: 1
              };
              
              const res = await window.api.invoke('saveBill', bill);
              if (res.error) {
                alert('Error saving bill: ' + res.error);
              } else {
                alert('Bill saved successfully! Invoice: ' + res.invoiceNumber);
                setCartItems([]);
                setPaymentModalOpen(false);
                // Optionally print receipt
                window.api.invoke('printReceipt', { bill: res.invoiceNumber });
                
                // Ask to save as PDF
                if (window.confirm('Would you like to export this invoice as an A4 PDF?')) {
                  const pdfRes = await window.api.invoke('exportPDF', { invoiceNumber: res.invoiceNumber }, 'invoice');
                  if (pdfRes && pdfRes.success) {
                    alert('PDF saved to Downloads folder: ' + pdfRes.filePath);
                  } else {
                    alert('Failed to generate PDF: ' + (pdfRes ? pdfRes.error : 'Unknown error'));
                  }
                }
              }
            } catch (err) {
              alert('Error: ' + err.message);
            }
          }}
        />
      )}
      {isDiscountModalOpen && <DiscountModal onClose={() => setDiscountModalOpen(false)} />}
      {isHeldBillsModalOpen && (
        <HeldBillsModal 
          bills={heldBills} 
          onClose={() => setHeldBillsModalOpen(false)} 
          onResume={(items) => {
            setCartItems(items);
            setHeldBillsModalOpen(false);
          }} 
        />
      )}
      {isCameraOpen && (
        <CameraScanner
          onClose={() => setCameraOpen(false)}
          onScan={async (barcode) => {
            setCameraOpen(false);
            const results = await window.api.searchProducts(barcode);
            if (results && results.length > 0) {
              handleScan({ ...results[0], price: results[0].selling_price || results[0].price });
            } else {
              alert('Product not found for barcode: ' + barcode);
            }
          }}
        />
      )}
    </div>
  );
};

export default BillingScreen;
