import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from './Button';

const themes = [
  { key: 'dark', label: 'Dark Charcoal', color: '#8b5cf6', icon: '🌙' },
  { key: 'light', label: 'Light Clean', color: '#6366f1', icon: '💡' },
  { key: 'blue', label: 'Ocean Blue', color: '#0ea5e9', icon: '🌊' },
  { key: 'green', label: 'Emerald Green', color: '#10b981', icon: '🌲' },
  { key: 'orange', label: 'Sunset Amber', color: '#f97316', icon: '🌅' },
];

const Header = () => {
  const navigate = useNavigate();
  const userStr = localStorage.getItem('user');
  const currentUser = userStr ? JSON.parse(userStr) : {};
  const dropdownRef = useRef(null);
  
  const logout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };
  const [time, setTime] = useState(new Date());
  const [printerStatus, setPrinterStatus] = useState('Online');
  const [currentTheme, setCurrentTheme] = useState('dark');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('pos_theme') || 'dark';
    setCurrentTheme(saved);
    document.documentElement.setAttribute('data-theme', saved);

    const handleThemeChange = () => {
      const updated = localStorage.getItem('pos_theme') || 'dark';
      setCurrentTheme(updated);
    };
    window.addEventListener('themeChanged', handleThemeChange);

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('themeChanged', handleThemeChange);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleThemeSelect = (themeKey) => {
    localStorage.setItem('pos_theme', themeKey);
    document.documentElement.setAttribute('data-theme', themeKey);
    setCurrentTheme(themeKey);
    setIsDropdownOpen(false);
    window.dispatchEvent(new Event('themeChanged'));
    if (window.api && window.api.saveThemeSettings) {
      window.api.saveThemeSettings({ theme: themeKey });
    }
  };

  const activeThemeObj = themes.find(t => t.key === currentTheme) || themes[0];

  return (
    <header style={styles.header}>
      <div style={styles.leftInfo}>
        <div style={styles.timeBlock}>
          <span style={styles.time}>{time.toLocaleTimeString()}</span>
          <span style={styles.date}>{time.toLocaleDateString()}</span>
        </div>
        <div style={styles.printerStatus}>
          <span style={{ ...styles.statusDot, backgroundColor: printerStatus === 'Online' ? 'var(--success)' : 'var(--danger)' }}></span>
          Printer {printerStatus}
        </div>
      </div>
      
      <div style={styles.userInfo}>
        {/* Theme Dropdown */}
        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <button 
            style={styles.themeBtn}
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            title="Change Theme"
          >
            <span>{activeThemeObj.icon}</span>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: activeThemeObj.color, display: 'inline-block' }}></span>
            <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Theme</span>
            <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>▼</span>
          </button>

          {isDropdownOpen && (
            <div style={styles.dropdownMenu}>
              <div style={styles.dropdownHeader}>Select Theme</div>
              {themes.map((t) => (
                <button
                  key={t.key}
                  style={{
                    ...styles.dropdownItem,
                    backgroundColor: currentTheme === t.key ? 'var(--active-bg)' : 'transparent',
                    color: currentTheme === t.key ? 'var(--primary-color)' : 'var(--text-color)',
                    fontWeight: currentTheme === t.key ? 600 : 400,
                  }}
                  onClick={() => handleThemeSelect(t.key)}
                >
                  <span style={{ fontSize: '1.1rem' }}>{t.icon}</span>
                  <span style={{ flex: 1, textAlign: 'left' }}>{t.label}</span>
                  <span style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: t.color, border: '1px solid var(--border-color)' }}></span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={styles.avatar}>
          {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
        </div>
        <div style={styles.userDetails}>
          <span style={styles.userName}>{currentUser?.name || 'Cashier'}</span>
          <span style={styles.userRole}>{currentUser?.role || 'Staff'}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={logout} style={{ marginLeft: '12px' }}>
          Logout
        </Button>
      </div>
    </header>
  );
};

const styles = {
  header: {
    height: '70px',
    background: 'var(--navbar-bg)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderBottom: '1px solid var(--border-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
    zIndex: 99,
    position: 'relative',
  },
  leftInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '32px',
  },
  timeBlock: {
    display: 'flex',
    flexDirection: 'column',
  },
  time: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: 'var(--text-color)',
  },
  date: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  printerStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    background: 'var(--input-bg)',
    padding: '6px 12px',
    borderRadius: '20px',
    border: '1px solid var(--border-color)',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  themeBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 14px',
    borderRadius: '10px',
    border: '1px solid var(--border-color)',
    background: 'var(--input-bg)',
    color: 'var(--text-color)',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  dropdownMenu: {
    position: 'absolute',
    top: '48px',
    right: 0,
    width: '220px',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    boxShadow: '0 10px 40px var(--shadow-heavy)',
    padding: '8px',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  dropdownHeader: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    padding: '6px 10px',
    borderBottom: '1px solid var(--border-color)',
    marginBottom: '4px',
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontSize: '0.9rem',
    fontFamily: 'inherit',
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'var(--gradient-primary)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '1.1rem',
    boxShadow: '0 2px 8px var(--primary-glow)',
  },
  userDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  userName: {
    fontSize: '0.95rem',
    fontWeight: '500',
    color: 'var(--text-color)',
  },
  userRole: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  }
};

export default Header;
