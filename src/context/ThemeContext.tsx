import React, { createContext, useContext, useEffect, useState } from 'react';
import { getStorageData, setStorageData, STORAGE_KEYS } from '../utils/storage';

interface ThemeContextType {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return getStorageData(STORAGE_KEYS.THEME, true); // Dark mode default for sleek linear aesthetic
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return getStorageData('aurafocus_sound_v1', true);
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setStorageData(STORAGE_KEYS.THEME, isDarkMode);
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  const toggleSound = () => {
    setSoundEnabled(prev => {
      const next = !prev;
      setStorageData('aurafocus_sound_v1', next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode, soundEnabled, toggleSound }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
