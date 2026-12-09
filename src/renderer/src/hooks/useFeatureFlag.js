import React, { createContext, useContext } from 'react';

export const FeatureFlagContext = createContext({
  flags: {},
  isFeatureEnabled: () => false,
});

export const FeatureFlagProvider = ({ flags = {}, children }) => {
  const isFeatureEnabled = (featureName) => {
    return !!flags[featureName];
  };

  return (
    <FeatureFlagContext.Provider value={{ flags, isFeatureEnabled }}>
      {children}
    </FeatureFlagContext.Provider>
  );
};

export const useFeatureFlag = (featureName) => {
  const context = useContext(FeatureFlagContext);
  
  if (!context) {
    throw new Error('useFeatureFlag must be used within a FeatureFlagProvider');
  }
  
  if (featureName) {
    return context.isFeatureEnabled(featureName);
  }
  
  return context;
};
