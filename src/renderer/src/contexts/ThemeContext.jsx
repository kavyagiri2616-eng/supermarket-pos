import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState({
    '--bg-primary': '#111827',
    '--bg-secondary': 'rgba(31, 41, 55, 0.7)',
    '--bg-glass': 'rgba(17, 24, 39, 0.65)',
    '--text-primary': '#f9fafb',
    '--text-secondary': '#9ca3af',
    '--accent-primary': '#3b82f6',
    '--accent-secondary': '#1d4ed8',
    '--danger': '#ef4444',
    '--success': '#10b981',
    '--border-color': 'rgba(255, 255, 255, 0.1)',
    '--blur': 'backdrop-filter: blur(12px);',
  });

  useEffect(() => {
    const loadTheme = async () => {
      try {
        if (window.api && window.api.admin && window.api.admin.getTheme) {
          const customTheme = await window.api.admin.getTheme();
          if (customTheme) {
            setTheme(prev => ({ ...prev, ...customTheme }));
          }
        }
      } catch (error) {
        console.error('Failed to load theme:', error);
      }
    };
    loadTheme();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    Object.entries(theme).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [theme]);

  const updateTheme = (newValues) => {
    setTheme(prev => ({ ...prev, ...newValues }));
  };

  return (
    <ThemeContext.Provider value={{ theme, updateTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
