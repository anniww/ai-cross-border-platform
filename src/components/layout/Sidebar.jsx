import { useI18n } from '../../i18n';
import { useTheme } from '../../contexts/ThemeContext';
import { IconImage, IconSearch, IconPen, IconShield, IconGlobe, IconSettings, IconMenu, IconClose, IconPalette } from '../icons/Icons';
import { useState } from 'react';

const menuItems = [
  { key: 'imageGen', Icon: IconImage },
  { key: 'seo', Icon: IconSearch },
  { key: 'adCopy', Icon: IconPen },
  { key: 'compliance', Icon: IconShield },
  { key: 'landingPage', Icon: IconGlobe },
  { key: 'apiManagement', Icon: IconSettings },
];

export default function Sidebar({ activeModule, onModuleChange, collapsed, onToggle }) {
  const { t } = useI18n();
  const { theme, changeTheme, themes } = useTheme();
  const [showThemes, setShowThemes] = useState(false);

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300 ease-out ${collapsed ? 'w-[68px]' : 'w-[240px]'}`}
      style={{
        background: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--glass-border)',
      }}
    >
      {/* Logo Area */}
      <div
        className="flex items-center h-16 px-3 shrink-0"
        style={{ borderBottom: '1px solid var(--glass-border)' }}
      >
        <button
          onClick={onToggle}
          className="w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-card)'; e.currentTarget.style.color = 'var(--accent)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
        >
          {collapsed ? <IconMenu size={18} /> : <IconClose size={18} />}
        </button>
        {!collapsed && (
          <div className="ml-2 overflow-hidden animate-fade-in">
            <div className="text-sm font-bold" style={{ background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              AI CROSS
            </div>
            <div className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
              全域一体化系统
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {menuItems.map(({ key, Icon }) => {
          const isActive = activeModule === key;
          return (
            <button
              key={key}
              onClick={() => onModuleChange(key)}
              className={`w-full flex items-center rounded-xl transition-all duration-200 group relative ${collapsed ? 'justify-center px-0 py-3' : 'px-3 py-2.5'}`}
              style={{
                background: isActive ? 'var(--accent-glow)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.background = 'var(--bg-card)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
              title={collapsed ? t(`nav.${key}`) : ''}
            >
              {isActive && (
                <div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
                  style={{ background: 'var(--accent)' }}
                />
              )}
              <span className={`shrink-0 ${collapsed ? '' : 'mr-3'}`}>
                <Icon size={19} />
              </span>
              {!collapsed && (
                <span className="text-[13px] font-medium truncate">{t(`nav.${key}`)}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Theme Selector */}
      <div className="px-2 pb-2 shrink-0" style={{ borderTop: '1px solid var(--glass-border)' }}>
        <div className="relative pt-2">
          <button
            onClick={() => setShowThemes(!showThemes)}
            className={`w-full flex items-center rounded-xl transition-all duration-200 ${collapsed ? 'justify-center px-0 py-3' : 'px-3 py-2.5'}`}
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-card)'; e.currentTarget.style.color = 'var(--accent)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            <span className={`shrink-0 ${collapsed ? '' : 'mr-3'}`}><IconPalette size={19} /></span>
            {!collapsed && <span className="text-[13px] font-medium">{t('common.theme')}</span>}
          </button>

          {showThemes && (
            <div
              className="absolute bottom-full left-0 mb-2 rounded-xl p-2 z-50 animate-fade-in"
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-primary)',
                boxShadow: 'var(--shadow-elevated)',
                width: collapsed ? '200px' : '100%',
                left: collapsed ? '68px' : '0',
              }}
            >
              <div className="text-[11px] font-semibold uppercase px-2 py-1 mb-1" style={{ color: 'var(--text-muted)', letterSpacing: '0.5px' }}>
                选择主题
              </div>
              {themes.map(t => (
                <button
                  key={t.id}
                  onClick={() => { changeTheme(t.id); setShowThemes(false); }}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-lg transition-all duration-150"
                  style={{
                    background: theme === t.id ? 'var(--accent-glow)' : 'transparent',
                    color: theme === t.id ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                  onMouseEnter={e => { if (theme !== t.id) e.currentTarget.style.background = 'var(--bg-card-hover)'; }}
                  onMouseLeave={e => { if (theme !== t.id) e.currentTarget.style.background = 'transparent'; }}
                >
                  <div className="flex gap-0.5">
                    {t.preview.map((c, i) => (
                      <div key={i} className="w-3 h-3 rounded-full" style={{ background: c }} />
                    ))}
                  </div>
                  <span className="text-xs font-medium">{t.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {!collapsed && (
          <div className="text-center py-2">
            <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>v2.0 Pro</span>
          </div>
        )}
      </div>
    </aside>
  );
}
