import { useState, useRef, useEffect } from 'react';
import { useI18n } from '../../i18n';
import { IconChat, IconZap } from '../icons/Icons';

export default function Header({ onChatToggle, activeModule }) {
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

  const moduleNames = {
    imageGen: t('nav.imageGen'),
    seo: t('nav.seo'),
    adCopy: t('nav.adCopy'),
    compliance: t('nav.compliance'),
    landingPage: t('nav.landingPage'),
    apiManagement: t('nav.apiManagement'),
  };

  return (
    <header
      className="h-14 flex items-center justify-between px-5 shrink-0 sticky top-0 z-30"
      style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid var(--glass-border)',
      }}
    >
      {/* Left: Module Name */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full" style={{ background: 'var(--accent-gradient)' }} />
          <h1 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {moduleNames[activeModule] || t('app.title')}
          </h1>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Language Switcher */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => setShowLang(!showLang)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
            style={{
              background: 'var(--bg-card)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-secondary)',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-secondary)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            <span className="text-sm">{languages[locale]?.flag}</span>
            <span className="hidden sm:inline">{languages[locale]?.name}</span>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg>
          </button>
          {showLang && (
            <div
              className="absolute right-0 top-full mt-2 rounded-xl py-2 w-52 max-h-80 overflow-y-auto z-50 animate-fade-in"
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-primary)',
                boxShadow: 'var(--shadow-elevated)',
              }}
            >
              {Object.entries(languages).map(([code, lang]) => (
                <button
                  key={code}
                  onClick={() => { changeLocale(code); setShowLang(false); }}
                  className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-all duration-150"
                  style={{
                    background: locale === code ? 'var(--accent-glow)' : 'transparent',
                    color: locale === code ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                  onMouseEnter={e => { if (locale !== code) e.currentTarget.style.background = 'var(--bg-card-hover)'; }}
                  onMouseLeave={e => { if (locale !== code) e.currentTarget.style.background = locale === code ? 'var(--accent-glow)' : 'transparent'; }}
                >
                  <span className="text-sm">{lang.flag}</span>
                  <span className="font-medium">{lang.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* AI Chat Toggle */}
        <button
          onClick={onChatToggle}
          className="btn-accent flex items-center gap-1.5 !py-1.5 !px-3 !text-xs !rounded-lg"
        >
          <IconZap size={14} />
          <span className="hidden sm:inline">{t('chat.title')}</span>
        </button>
      </div>
    </header>
  );
}
