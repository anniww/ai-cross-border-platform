import { useState, useRef, useEffect } from 'react';
import { useI18n } from '../../i18n';

export default function Header({ onChatToggle }) {
  const { t, locale, changeLocale, languages } = useI18n();
  const [showLang, setShowLang] = useState(false);
  const langRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setShowLang(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <h1 className="text-base font-semibold text-slate-800 hidden sm:block">{t('app.title')}</h1>
        <h1 className="text-sm font-semibold text-slate-800 sm:hidden">AI 系统</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Language Switcher */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => setShowLang(!showLang)}
            className="flex items-center gap-1 px-2 py-1.5 text-sm rounded-lg hover:bg-slate-100 border border-slate-200"
          >
            <span>{languages[locale]?.flag}</span>
            <span className="hidden sm:inline text-xs">{languages[locale]?.name}</span>
            <span className="text-xs">▼</span>
          </button>
          {showLang && (
            <div className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg py-1 w-48 max-h-80 overflow-y-auto z-50">
              {Object.entries(languages).map(([code, lang]) => (
                <button
                  key={code}
                  onClick={() => { changeLocale(code); setShowLang(false); }}
                  className={`w-full text-left px-3 py-1.5 text-sm hover:bg-slate-50 flex items-center gap-2 ${locale === code ? 'bg-indigo-50 text-indigo-600' : ''}`}
                >
                  <span>{lang.flag}</span>
                  <span>{lang.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* AI Chat Toggle */}
        <button
          onClick={onChatToggle}
          className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
        >
          <span>💬</span>
          <span className="hidden sm:inline">{t('chat.title')}</span>
        </button>
      </div>
    </header>
  );
}
