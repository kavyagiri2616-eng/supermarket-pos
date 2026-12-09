import React, { createContext, useContext } from 'react';

export const PermissionContext = createContext({
  permissions: [],
  hasPermission: () => false,
});

export const PermissionProvider = ({ permissions = [], children }) => {
  const hasPermission = (permission) => {
    return permissions.includes(permission) || permissions.includes('admin');
  };

  return (
    <PermissionContext.Provider value={{ permissions, hasPermission }}>
      {children}
    </PermissionContext.Provider>
  );
};

export const usePermission = (requiredPermission) => {
  const context = useContext(PermissionContext);
  
  if (!context) {
    throw new Error('usePermission must be used within a PermissionProvider');
  }
  
  if (requiredPermission) {
    return context.hasPermission(requiredPermission);
  }
  
  return context;
};
