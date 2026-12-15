import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { LanguageCode, LanguageContextValue, LocalizedText } from '../types/i18n';
import { translations, type Translation } from '../i18n/translations';
import { getLocalizedText } from '../utils/localize';

const LANG_STORAGE_KEY = 'mr-portfolio-lang';

interface FullLanguageContext extends LanguageContextValue {
  t: Translation;
  l: (text: LocalizedText | undefined | null) => string;
}

const LanguageContext = createContext<FullLanguageContext | undefined>(undefined);

function getInitialLanguage(): LanguageCode {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'uz';
  } catch {
    return 'uz';
  }
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // storage unavailable
    }
  }, [language]);

  const setLanguage = useCallback((lang: LanguageCode) => setLanguageState(lang), []);
  const toggleLanguage = useCallback(
    () => setLanguageState((prev) => (prev === 'uz' ? 'en' : 'uz')),
    []
  );

  const value = useMemo<FullLanguageContext>(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t: translations[language],
      l: (text) => getLocalizedText(text, language),
    }),
    [language, setLanguage, toggleLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): FullLanguageContext {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
  return ctx;
}
