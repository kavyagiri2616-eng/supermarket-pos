import React, { createContext, useContext, useState, useEffect } from 'react';

const PermissionContext = createContext();

export const PermissionProvider = ({ children }) => {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPermissions = async () => {
      try {
        if (window.api && window.api.admin && window.api.admin.getPermissions) {
          const perms = await window.api.admin.getPermissions();
          setPermissions(perms || []);
        }
      } catch (error) {
        console.error('Failed to load permissions:', error);
      } finally {
        setLoading(false);
      }
    };
    loadPermissions();
  }, []);

  const hasPermission = (permission) => {
    return permissions.includes(permission) || permissions.includes('ADMIN_ALL');
  };

  return (
    <PermissionContext.Provider value={{ permissions, hasPermission, loading }}>
      {children}
    </PermissionContext.Provider>
  );
};

export const usePermission = () => useContext(PermissionContext);
