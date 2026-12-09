import React, { useState, useEffect } from 'react';

const officialThemes = [
  { 
    key: 'dark', 
    name: 'Dark Theme', 
    subtitle: 'Premium Charcoal (Default)',
    primaryColor: '#8b5cf6', 
    bgColor: '#0f0f1a',
    cardBg: '#1e1e32',
    icon: '🌙' 
  },
  { 
    key: 'light', 
    name: 'Light Theme', 
    subtitle: 'Clean & Professional',
    primaryColor: '#6366f1', 
    bgColor: '#f1f5f9',
    cardBg: '#ffffff',
    icon: '💡' 
  },
  { 
    key: 'blue', 
    name: 'Blue Theme', 
    subtitle: 'Ocean Navy',
    primaryColor: '#0ea5e9', 
    bgColor: '#0c1222',
    cardBg: '#141e37',
    icon: '🌊' 
  },
  { 
    key: 'green', 
    name: 'Green Theme', 
    subtitle: 'Emerald Forest',
    primaryColor: '#10b981', 
    bgColor: '#0a1612',
    cardBg: '#142823',
    icon: '🌲' 
  },
  { 
    key: 'orange', 
    name: 'Orange Theme', 
    subtitle: 'Sunset Amber',
    primaryColor: '#f97316', 
    bgColor: '#1a120a',
    cardBg: '#281c12',
    icon: '🌅' 
  },
];

export default function ThemeCustomizer() {
  const [currentTheme, setCurrentTheme] = useState('dark');

  useEffect(() => {
    const saved = localStorage.getItem('pos_theme') || 'dark';
    setCurrentTheme(saved);
  }, []);

  const handleSelectTheme = async (themeKey) => {
    localStorage.setItem('pos_theme', themeKey);
    document.documentElement.setAttribute('data-theme', themeKey);
    setCurrentTheme(themeKey);
    window.dispatchEvent(new Event('themeChanged'));

    if (window.api && window.api.saveThemeSettings) {
      await window.api.saveThemeSettings({ theme: themeKey });
    }
  };

  const activeObj = officialThemes.find(t => t.key === currentTheme) || officialThemes[0];

  return (
    <div>
      <div className="flex-row">
        <h2>Theme Customizer</h2>
        <span className="badge badge-primary" style={{ fontSize: '0.9rem', padding: '6px 12px' }}>
          Active: {activeObj.icon} {activeObj.name}
        </span>
      </div>
      
      <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.95rem' }}>
        Select one of the 5 official themes from the legacy supermarket web application. Your selection instantly updates across all POS screens, receipts, and reports.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        {officialThemes.map((theme) => {
          const isSelected = currentTheme === theme.key;
          return (
            <div
              key={theme.key}
              onClick={() => handleSelectTheme(theme.key)}
              style={{
                background: 'var(--card-bg)',
                border: `2px solid ${isSelected ? theme.primaryColor : 'var(--border-color)'}`,
                borderRadius: '16px',
                padding: '20px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                position: 'relative',
                boxShadow: isSelected ? `0 8px 30px rgba(${hexToRgb(theme.primaryColor)}, 0.25)` : 'var(--card-shadow)',
                transform: isSelected ? 'translateY(-4px)' : 'none',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <span style={{ fontSize: '1.8rem', width: '44px', height: '44px', background: 'var(--input-bg)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {theme.icon}
                </span>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-color)' }}>{theme.name}</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{theme.subtitle}</span>
                </div>
              </div>

              {/* Color swatches preview */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <div style={{ flex: 1, height: '36px', background: theme.bgColor, borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: theme.key === 'light' ? '#000' : '#fff' }}>
                  Base
                </div>
                <div style={{ flex: 1, height: '36px', background: theme.cardBg, borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: theme.key === 'light' ? '#000' : '#fff' }}>
                  Card
                </div>
                <div style={{ flex: 1, height: '36px', background: theme.primaryColor, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: '#fff', fontWeight: 600 }}>
                  Primary
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '12px', marginTop: '4px' }}>
                <span style={{ fontSize: '0.8rem', color: isSelected ? theme.primaryColor : 'var(--text-muted)', fontWeight: isSelected ? 600 : 400 }}>
                  {isSelected ? '✓ Currently Active' : 'Click to Apply'}
                </span>
                {isSelected && (
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: theme.primaryColor, display: 'inline-block', boxShadow: `0 0 10px ${theme.primaryColor}` }}></span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="glass-container" style={{ borderColor: activeObj.primaryColor }}>
        <h3 style={{ marginTop: 0, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>🎨</span> Live Theme Preview: {activeObj.name}
        </h3>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="btn primary">Primary Action</button>
          <button className="btn secondary">Secondary Action</button>
          <button className="btn success">Success Button</button>
          <button className="btn danger">Danger Button</button>
          <input type="text" className="input" placeholder="Sample glass input field..." style={{ maxWidth: '250px' }} />
        </div>
      </div>
    </div>
  );
}

function hexToRgb(hex) {
  let c = hex.substring(1).split('');
  if (c.length === 3) {
    c = [c[0], c[0], c[1], c[1], c[2], c[2]];
  }
  c = '0x' + c.join('');
  return [(c >> 16) & 255, (c >> 8) & 255, c & 255].join(', ');
}
