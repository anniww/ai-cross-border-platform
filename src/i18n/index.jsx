import { createContext, useContext, useState, useCallback } from 'react';
import zh from './locales/zh';
import en from './locales/en';
import ru from './locales/ru';
import ja from './locales/ja';
import ko from './locales/ko';
import ar from './locales/ar';
import de from './locales/de';
import es from './locales/es';
import fr from './locales/fr';
import th from './locales/th';
import ms from './locales/ms';
import vi from './locales/vi';
import pt from './locales/pt';
import fil from './locales/fil';
import id from './locales/id';
import it from './locales/it';
import nl from './locales/nl';
import pl from './locales/pl';
import zhTW from './locales/zhTW';

export const languages = {
  zh: { name: '简体中文', flag: '🇨🇳', dir: 'ltr' },
  en: { name: 'English', flag: '🇺🇸', dir: 'ltr' },
  ru: { name: 'Русский', flag: '🇷🇺', dir: 'ltr' },
  ja: { name: '日本語', flag: '🇯🇵', dir: 'ltr' },
  ko: { name: '한국어', flag: '🇰🇷', dir: 'ltr' },
  ar: { name: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  de: { name: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
  es: { name: 'Español', flag: '🇪🇸', dir: 'ltr' },
  fr: { name: 'Français', flag: '🇫🇷', dir: 'ltr' },
  th: { name: 'ไทย', flag: '🇹🇭', dir: 'ltr' },
  ms: { name: 'Bahasa Melayu', flag: '🇲🇾', dir: 'ltr' },
  vi: { name: 'Tiếng Việt', flag: '🇻🇳', dir: 'ltr' },
  pt: { name: 'Português', flag: '🇧🇷', dir: 'ltr' },
  fil: { name: 'Filipino', flag: '🇵🇭', dir: 'ltr' },
  id: { name: 'Bahasa Indonesia', flag: '🇮🇩', dir: 'ltr' },
  it: { name: 'Italiano', flag: '🇮🇹', dir: 'ltr' },
  nl: { name: 'Nederlands', flag: '🇳🇱', dir: 'ltr' },
  pl: { name: 'Polski', flag: '🇵🇱', dir: 'ltr' },
  zhTW: { name: '繁體中文', flag: '🇹🇼', dir: 'ltr' },
};

const translations = { zh, en, ru, ja, ko, ar, de, es, fr, th, ms, vi, pt, fil, id, it, nl, pl, zhTW };

const I18nContext = createContext();

export function I18nProvider({ children }) {
  const [locale, setLocale] = useState(() => localStorage.getItem('app_locale') || 'zh');

  const changeLocale = useCallback((newLocale) => {
    setLocale(newLocale);
    localStorage.setItem('app_locale', newLocale);
    document.documentElement.dir = languages[newLocale]?.dir || 'ltr';
  }, []);

  const t = useCallback((key, params = {}) => {
    const keys = key.split('.');
    let value = translations[locale];
    for (const k of keys) {
      value = value?.[k];
    }
    if (!value) {
      let fallback = translations['zh'];
      for (const k of keys) {
        fallback = fallback?.[k];
      }
      value = fallback || key;
    }
    if (typeof value === 'string' && Object.keys(params).length) {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(`{${k}}`, v);
      });
    }
    return value;
  }, [locale]);

  return (
    <I18nContext.Provider value={{ locale, changeLocale, t, languages }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
