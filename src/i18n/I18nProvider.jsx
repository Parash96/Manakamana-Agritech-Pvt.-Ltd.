import { createContext, useContext, useMemo } from 'react';
import { t as translate } from './t.js';

/** Each language is its own prerendered page: `/` (en) and `/ne/` (ne). */
export const LANG_PATHS = { en: '/', ne: '/ne/' };

const I18nContext = createContext(null);

export function I18nProvider({ lang = 'en', children }) {
  const value = useMemo(
    () => ({
      lang,
      t: (v, vars) => translate(v, lang, vars),
      otherLang: lang === 'en' ? 'ne' : 'en',
      otherLangHref: lang === 'en' ? LANG_PATHS.ne : LANG_PATHS.en,
    }),
    [lang],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useLang() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useLang must be used inside <I18nProvider>');
  return ctx;
}

/** Detect the page language from the URL (client side). */
export function langFromPath(pathname = '/') {
  return /^\/ne(\/|$)/.test(pathname) ? 'ne' : 'en';
}
