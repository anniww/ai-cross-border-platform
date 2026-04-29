import { useState, useRef, useEffect } from 'react';
import { useI18n } from '../../i18n';
import { IconChat, IconZap, IconMenu } from '../icons/Icons';

export default function Header({ onChatToggle, onMenuToggle, isMobile, activeModule }) {
  const { t, locale, changeLocale, languages } = useI18n();
  const [showLang, setShowLang] = useState(false);
  const langRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (langRef.current && !langRef.current.contains(e.target)) setShowLang(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const moduleNames = {
    imageGen: t('nav.imageGen'), seo: t('nav.seo'), adCopy: t('nav.adCopy'),
    compliance: t('nav.compliance'), landingPage: t('nav.landingPage'), apiManagement: t('nav.apiManagement'),
  };

  return (
    <header className="h-14 flex items-center justify-between px-5 shrink-0 sticky top-0 z-30"
      style={{ background: 'var(--bg-nav)', backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', borderBottom: '1px solid var(--border-subtle)' }}>
      <div className="flex items-center gap-3">
        {isMobile && (
          <button onClick={onMenuToggle} className="btn-ghost btn-icon" style={{ color: 'var(--text-secondary)' }}>
            <IconMenu size={18} />
          </button>
        )}
        <h1 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {moduleNames[activeModule] || t('app.title')}
        </h1>
        <span className="badge badge-accent text-[10px] hidden sm:inline-flex">AI Powered</span>
      </div>

      <div className="flex items-center gap-2">
        {/* Language */}
        <div className="relative" ref={langRef}>
          <button onClick={() => setShowLang(!showLang)}
            className="btn btn-ghost btn-sm gap-1.5"
            style={{ color: 'var(--text-secondary)' }}>
            <span className="text-sm">{languages[locale]?.flag}</span>
            <span className="hidden sm:inline text-xs">{languages[locale]?.name}</span>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg>
          </button>
          {showLang && (
            <div className="absolute right-0 top-full mt-1.5 rounded-xl py-1 w-48 max-h-80 overflow-y-auto z-50 animate-scale-in"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', boxShadow: 'var(--shadow-lg)' }}>
              {Object.entries(languages).map(([code, lang]) => (
                <button key={code} onClick={() => { changeLocale(code); setShowLang(false); }}
                  className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-all"
                  style={{ background: locale === code ? 'var(--accent-muted)' : 'transparent', color: locale === code ? 'var(--accent-light)' : 'var(--text-secondary)' }}
                  onMouseEnter={e => { if (locale !== code) e.currentTarget.style.background = 'var(--bg-raised)'; }}
                  onMouseLeave={e => { if (locale !== code) e.currentTarget.style.background = locale === code ? 'var(--accent-muted)' : 'transparent'; }}>
                  <span className="text-sm">{lang.flag}</span>
                  <span className="font-medium">{lang.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* AI Chat */}
        <button onClick={onChatToggle} className="btn btn-primary btn-sm">
          <IconZap size={14} />
          <span className="hidden sm:inline">{t('chat.title')}</span>
        </button>
      </div>
    </header>
  );
}
