'use client';
import { createContext, useState, useEffect, useCallback } from 'react';
import translations from '@/config/translations';

export const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');

  useEffect(() => {
    const saved = localStorage.getItem('onlyme_lang');
    if (saved && translations[saved]) {
      setLang(saved);
    }
  }, []);

  const switchLanguage = useCallback((newLang) => {
    if (translations[newLang]) {
      setLang(newLang);
      localStorage.setItem('onlyme_lang', newLang);
    }
  }, []);

  const t = useCallback((key) => {
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, switchLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
