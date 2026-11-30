import { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { loadDevanagariFont } from '../fonts';
import { en } from '../i18n/translations/en';
import { hi } from '../i18n/translations/hi';
import { mr } from '../i18n/translations/mr';

const DICTIONARIES = { en, hi, mr };
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useLocalStorage('fitwithaj_lang', 'en');

  useEffect(() => {
    if (lang === 'hi' || lang === 'mr') {
      loadDevanagariFont();
    }
  }, [lang]);

  const t = (path, fallback) => {
    const dict = DICTIONARIES[lang] || en;
    const parts = path.split('.');
    let cur = dict;
    for (const p of parts) {
      cur = cur?.[p];
      if (cur === undefined) break;
    }
    if (typeof cur === 'string') return cur;

    let enCur = en;
    for (const p of parts) {
      enCur = enCur?.[p];
    }
    return typeof enCur === 'string' ? enCur : fallback || path;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return ctx;
}
