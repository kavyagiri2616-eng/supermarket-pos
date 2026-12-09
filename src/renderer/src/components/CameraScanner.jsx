import React, { useEffect, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export default function CameraScanner({ onScan, onClose }) {
  const [error, setError] = useState(null);

  useEffect(() => {
    const html5QrCode = new Html5Qrcode("reader");
    
    html5QrCode.start(
      { facingMode: "environment" }, 
      {
        fps: 10,
        qrbox: { width: 250, height: 150 }
      },
      (decodedText) => {
        // Stop scanning after first successful scan
        html5QrCode.stop().then(() => {
          onScan(decodedText);
        }).catch(err => console.error(err));
      },
      (errorMessage) => {
        // Ignore continuous scanning errors
      }
    ).catch((err) => {
      setError("Failed to start camera. Please ensure camera permissions are granted.");
      console.error(err);
    });

    return () => {
      if (html5QrCode.isScanning) {
        html5QrCode.stop().catch(console.error);
      }
    };
  }, [onScan]);

  return (
    <div className="modal-overlay">
      <div className="glass-modal">
        <h3>📷 Camera Scanner</h3>
        {error ? (
          <p style={{ color: '#ff4757', margin: '15px 0' }}>{error}</p>
        ) : (
          <div style={{ marginTop: '15px' }}>
            <div id="reader" style={{ width: '100%', borderRadius: '12px', overflow: 'hidden' }}></div>
            <p style={{ textAlign: 'center', fontSize: '12px', opacity: 0.7, marginTop: '10px' }}>
              Hold a barcode in front of the camera to scan
            </p>
          </div>
        )}
        <button className="glass-btn primary" style={{ marginTop: '20px', width: '100%' }} onClick={onClose}>
          Close Camera
        </button>
      </div>
    </div>
  );
}
