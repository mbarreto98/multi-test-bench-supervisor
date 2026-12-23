import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import ptBR from '../i18n/pt-BR';
import enUS from '../i18n/en-US';

const TRANSLATIONS = {
  'pt-BR': ptBR,
  'en-US': enUS,
};

const LANGUAGES = [
  { code: 'pt-BR', label: 'PT' },
  { code: 'en-US', label: 'EN' },
];

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const stored = localStorage.getItem('language');
    return stored && TRANSLATIONS[stored] ? stored : 'pt-BR';
  });

  const switchLanguage = useCallback((code) => {
    if (TRANSLATIONS[code]) {
      setLanguage(code);
      localStorage.setItem('language', code);
    }
  }, []);

  const t = useMemo(() => TRANSLATIONS[language] || ptBR, [language]);

  return (
    <LanguageContext.Provider value={{ language, switchLanguage, languages: LANGUAGES, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
