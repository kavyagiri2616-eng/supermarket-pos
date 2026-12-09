import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ collapsed, onToggle }) => {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : {};
  const [flags, setFlags] = useState([]);

  const loadFlags = async () => {
    if (window.api && window.api.getFeatureFlags) {
      const f = await window.api.getFeatureFlags();
      setFlags(f);
    }
  };

  useEffect(() => {
    loadFlags();
    window.addEventListener('featureFlagsChanged', loadFlags);
    return () => window.removeEventListener('featureFlagsChanged', loadFlags);
  }, []);
  
  const hasPermission = (perm) => user.role === 'admin' || (user.permissions && user.permissions.includes(perm));
  
  const isFeatureEnabled = (featureKey) => {
    const flag = flags.find(f => f.feature_key === featureKey);
    return flag ? flag.is_enabled === 1 : true; // default to true if missing
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: '📊', permission: 'VIEW_DASHBOARD', featureFlag: 'enable_analytics' },
    { name: 'Billing', path: '/billing', icon: '🛒', permission: 'CREATE_BILL' },
    { name: 'Returns', path: '/returns', icon: '↩️', permission: 'CREATE_BILL', featureFlag: 'enable_returns' },
    { name: 'Inventory', path: '/inventory', icon: '📦', permission: 'MANAGE_INVENTORY' },
    { name: 'Customers', path: '/customers', icon: '👥', permission: 'VIEW_CUSTOMERS' },
    { name: 'Cash Recon', path: '/cash-recon', icon: '💵', permission: 'CREATE_BILL', featureFlag: 'enable_cash_recon' },
    { name: 'Reports', path: '/reports', icon: '📄', permission: 'VIEW_REPORTS' },
    { name: 'Vendors', path: '/vendors', icon: '🏢', permission: 'MANAGE_INVENTORY' },
    { name: 'Purchase Orders', path: '/purchase-orders', icon: '📝', permission: 'MANAGE_INVENTORY' },
    { name: 'Labels', path: '/label-manager', icon: '🏷️', permission: 'MANAGE_INVENTORY' },
    { name: 'Settings', path: '/settings', icon: '⚙️', permission: 'MANAGE_SETTINGS' },
  ];

  return (
    <aside style={{ ...styles.sidebar, width: collapsed ? '80px' : '260px' }}>
      <div style={styles.header}>
        {!collapsed && <h2 style={styles.brand}>POS</h2>}
        <button onClick={onToggle} style={styles.toggleBtn}>
          {collapsed ? '▶' : '◀'}
        </button>
      </div>
      
      <nav style={styles.nav}>
        {navItems.map((item) => {
          if (item.permission && !hasPermission(item.permission)) return null;
          if (item.featureFlag && !isFeatureEnabled(item.featureFlag)) return null;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              style={({ isActive }) => ({
                ...styles.navItem,
                ...(isActive ? styles.navItemActive : {}),
                justifyContent: collapsed ? 'center' : 'flex-start'
              })}
            >
              <span style={styles.icon}>{item.icon}</span>
              {!collapsed && <span style={styles.label}>{item.name}</span>}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

const styles = {
  sidebar: {
    background: 'var(--bg-secondary)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderRight: '1px solid var(--border-color)',
    transition: 'width 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 10,
    boxShadow: '4px 0 24px rgba(0,0,0,0.2)',
  },
  header: {
    height: '70px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 20px',
    borderBottom: '1px solid var(--border-color)',
  },
  brand: {
    margin: 0,
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: 'var(--accent-primary)',
    letterSpacing: '2px',
  },
  toggleBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    fontSize: '1.2rem',
    padding: '8px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.2s',
  },
  nav: {
    padding: '20px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px 16px',
    borderRadius: '12px',
    color: 'var(--text-secondary)',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
  },
  navItemActive: {
    background: 'var(--active-bg)',
    color: 'var(--primary-color)',
    fontWeight: '600',
    boxShadow: '0 0 20px var(--primary-glow)',
  },
  icon: {
    fontSize: '1.2rem',
    minWidth: '24px',
    textAlign: 'center',
  },
  label: {
    marginLeft: '16px',
    fontSize: '0.95rem',
  }
};

export default Sidebar;
