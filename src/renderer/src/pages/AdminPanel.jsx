import React, { useState } from 'react';
import RolePermissions from '../components/RolePermissions';
import FeatureFlags from '../components/FeatureFlags';
import ThemeCustomizer from '../components/ThemeCustomizer';
import '../styles/admin.css';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('permissions');

  return (
    <div className="admin-panel glass-container">
      <h1 className="page-title">Admin Panel</h1>
      <div className="tabs">
        <button 
          className={activeTab === 'permissions' ? 'active' : ''} 
          onClick={() => setActiveTab('permissions')}
        >
          Role Permissions
        </button>
        <button 
          className={activeTab === 'features' ? 'active' : ''} 
          onClick={() => setActiveTab('features')}
        >
          Feature Flags
        </button>
        <button 
          className={activeTab === 'theme' ? 'active' : ''} 
          onClick={() => setActiveTab('theme')}
        >
          Theme Customizer
        </button>
      </div>
      <div className="tab-content">
        {activeTab === 'permissions' && <RolePermissions />}
        {activeTab === 'features' && <FeatureFlags />}
        {activeTab === 'theme' && <ThemeCustomizer />}
      </div>
    </div>
  );
}
