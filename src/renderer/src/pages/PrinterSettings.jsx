import React, { useState } from 'react';
import '../styles/admin.css';

export default function PrinterSettings() {
  const [printerType, setPrinterType] = useState('usb');
  const [settings, setSettings] = useState({
    usbPath: '/dev/usb/lp0',
    networkIp: '192.168.1.100',
    port: '9100',
    paperWidth: '80mm'
  });

  const handleChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleTestPrint = async () => {
    if (window.api && window.api.testPrint) {
      await window.api.testPrint({ type: printerType, ...settings });
      alert('Test print command sent!');
    } else {
      alert('Mock: Test print command sent!');
    }
  };

  return (
    <div className="glass-container">
      <h1 className="page-title">Printer Settings</h1>
      
      <div className="form-group">
        <label>Printer Connection Type</label>
        <div style={{ display: 'flex', gap: '20px', marginTop: '10px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="radio" checked={printerType === 'usb'} onChange={() => setPrinterType('usb')} />
            USB Printer
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="radio" checked={printerType === 'network'} onChange={() => setPrinterType('network')} />
            Network Printer (Thermal)
          </label>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: '30px' }}>
        <div>
          {printerType === 'usb' ? (
            <div className="form-group">
              <label>USB Port / Device Path</label>
              <input type="text" name="usbPath" value={settings.usbPath} onChange={handleChange} />
              <small style={{ color: 'var(--text-secondary)' }}>e.g. /dev/usb/lp0 or COM3</small>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label>Printer IP Address</label>
                <input type="text" name="networkIp" value={settings.networkIp} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Port</label>
                <input type="text" name="port" value={settings.port} onChange={handleChange} />
              </div>
            </>
          )}
          
          <div className="form-group">
            <label>Paper Width</label>
            <select name="paperWidth" value={settings.paperWidth} onChange={handleChange}>
              <option value="58mm">58mm (2 inch)</option>
              <option value="80mm">80mm (3 inch)</option>
            </select>
          </div>
        </div>
        
        <div className="glass-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h3 style={{ marginTop: 0 }}>Printer Action</h3>
          <button className="btn secondary" style={{ marginBottom: '10px', width: '200px' }} onClick={handleTestPrint}>Print Test Page</button>
          <button className="btn" style={{ width: '200px' }}>Save Settings</button>
        </div>
      </div>
    </div>
  );
}
