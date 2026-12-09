import React, { useState, useEffect } from 'react';

export default function RolePermissions() {
  const [roles, setRoles] = useState(['Admin', 'Manager', 'Cashier', 'Stockist']);
  const modules = ['Billing', 'Inventory', 'Reports', 'Settings', 'Users'];
  
  const [permissions, setPermissions] = useState({});

  useEffect(() => {
    // Initializing default permissions
    const initPerms = {};
    roles.forEach(role => {
      initPerms[role] = {};
      modules.forEach(mod => {
        initPerms[role][mod] = role === 'Admin';
      });
    });
    setPermissions(initPerms);
  }, []);

  const togglePermission = (role, mod) => {
    setPermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [mod]: !prev[role][mod]
      }
    }));
  };

  const savePermissions = async () => {
    try {
      if (window.api && window.api.savePermissions) {
        await window.api.savePermissions(permissions);
        alert('Permissions saved successfully!');
      } else {
        console.log('Permissions to save:', permissions);
        alert('Permissions saved (mock)!');
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (Object.keys(permissions).length === 0) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex-row">
        <h2>Role Permissions Matrix</h2>
        <button className="btn" onClick={savePermissions}>Save Changes</button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Module</th>
              {roles.map(role => <th key={role}>{role}</th>)}
            </tr>
          </thead>
          <tbody>
            {modules.map(mod => (
              <tr key={mod}>
                <td>{mod}</td>
                {roles.map(role => (
                  <td key={`${role}-${mod}`}>
                    <label className="toggle-switch">
                      <input 
                        type="checkbox" 
                        checked={permissions[role][mod]} 
                        onChange={() => togglePermission(role, mod)} 
                      />
                      <span className="slider"></span>
                    </label>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
