'use client';
import { createContext, useState, useEffect, useCallback } from 'react';

export const ThemeContext = createContext(null);

function getInitialDark() {
  if (typeof window === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(getInitialDark);

  useEffect(() => {
    // Sync state with the inline script that already ran
    const hasDark = document.documentElement.classList.contains('dark');
    if (hasDark !== isDark) {
      setIsDark(hasDark);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark(prev => {
      const next = !prev;
      localStorage.setItem('onlyme_theme', next ? 'dark' : 'light');
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
