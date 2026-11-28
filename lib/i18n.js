import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ms from './translations/ms';

// English / Bahasa Melayu. The English text itself is the translation key:
//   t('Converter')                 -> "Penukar" in Malay
//   t('{n} XP to {rank}', { ... }) -> placeholders filled from params
// English is shown for any text that has no Malay entry yet.
export const LANGUAGES = { en: 'English', ms: 'Bahasa Melayu' };

const dictionaries = { ms };
const STORAGE_KEY = 'language';

let currentLanguage = 'en';

export function translate(text, params) {
  const dictionary = dictionaries[currentLanguage];
  let result = (dictionary && dictionary[text]) || text;
  if (params) {
    result = result.replace(/\{(\w+)\}/g, (match, name) => (params[name] !== undefined ? String(params[name]) : match));
  }
  return result;
}

// For code outside components (alerts in helpers, the error screen)
export const t = translate;
export const getLanguage = () => currentLanguage;

const LanguageContext = createContext({ language: 'en', setLanguage: () => {}, t: translate });

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState('en');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(saved => {
        if (saved && LANGUAGES[saved]) {
          currentLanguage = saved;
          setLanguageState(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setLanguage = (next) => {
    currentLanguage = next; // set before re-rendering so translate() already uses it
    setLanguageState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  };

  // A new t per language makes every screen using useLanguage() re-render on change
  const value = useMemo(() => ({ language, setLanguage, t: (text, params) => translate(text, params) }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
