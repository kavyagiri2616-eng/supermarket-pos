import React, { createContext, useContext, useState, useEffect } from 'react';

const FeatureFlagContext = createContext();

export const FeatureFlagProvider = ({ children }) => {
  const [flags, setFlags] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFlags = async () => {
      try {
        if (window.api && window.api.admin && window.api.admin.getFeatureFlags) {
          const loadedFlags = await window.api.admin.getFeatureFlags();
          setFlags(loadedFlags || {});
        }
      } catch (error) {
        console.error('Failed to load feature flags:', error);
      } finally {
        setLoading(false);
      }
    };
    loadFlags();
  }, []);

  const isFeatureEnabled = (flagName) => {
    return !!flags[flagName];
  };

  return (
    <FeatureFlagContext.Provider value={{ flags, isFeatureEnabled, loading }}>
      {children}
    </FeatureFlagContext.Provider>
  );
};

export const useFeatureFlag = () => useContext(FeatureFlagContext);
