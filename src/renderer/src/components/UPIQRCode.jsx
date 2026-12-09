import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

const UPIQRCode = ({ vpa, amount }) => {
  const [qrSrc, setQrSrc] = useState('');

  useEffect(() => {
    const generateQR = async () => {
      try {
        const upiString = `upi://pay?pa=${vpa}&pn=Supermarket&am=${amount}&cu=INR`;
        const url = await QRCode.toDataURL(upiString, { 
            color: { dark: '#ffffff', light: '#00000000' },
            width: 200,
            margin: 1
        });
        setQrSrc(url);
      } catch (err) {
        console.error(err);
      }
    };
    generateQR();
  }, [vpa, amount]);

  return (
    <div className="upi-qr-container glass-panel">
      {qrSrc ? <img src={qrSrc} alt="UPI QR Code" className="upi-qr-img" /> : <span>Generating QR...</span>}
      <p>Scan to pay ₹{amount.toFixed(2)}</p>
    </div>
  );
};

export default UPIQRCode;
