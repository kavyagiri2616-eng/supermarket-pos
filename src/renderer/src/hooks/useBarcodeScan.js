import { useEffect, useRef } from 'react';

export const useBarcodeScan = (onScan, options = {}) => {
  const { threshold = 50, prefix = '', suffix = 'Enter' } = options;
  const barcodeBuffer = useRef('');
  const lastKeyTime = useRef(Date.now());

  useEffect(() => {
    const handleKeyDown = (e) => {
      const currentTime = Date.now();
      
      // If time since last key is greater than threshold, reset buffer
      if (currentTime - lastKeyTime.current > threshold) {
        barcodeBuffer.current = '';
      }
      
      lastKeyTime.current = currentTime;

      // Ignore single character modifier keys
      if (e.key.length > 1 && e.key !== suffix) return;

      if (e.key === suffix) {
        if (barcodeBuffer.current.length > 2) {
          // It's likely a scan, prevent default form submission if any
          e.preventDefault();
          
          let scannedCode = barcodeBuffer.current;
          if (prefix && scannedCode.startsWith(prefix)) {
            scannedCode = scannedCode.slice(prefix.length);
          }
          
          onScan(scannedCode);
        }
        barcodeBuffer.current = '';
      } else {
        barcodeBuffer.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onScan, threshold, prefix, suffix]);
};
