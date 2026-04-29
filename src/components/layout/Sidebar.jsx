import { useI18n } from '../../i18n';
import { useTheme } from '../../contexts/ThemeContext';
import { IconImage, IconSearch, IconPen, IconShield, IconGlobe, IconSettings, IconMenu, IconPalette } from '../icons/Icons';
import { useState } from 'react';

const menuItems = [
  { key: 'imageGen', Icon: IconImage, emoji: '🎨' },
  { key: 'seo', Icon: IconSearch, emoji: '🔍' },
  { key: 'adCopy', Icon: IconPen, emoji: '✍️' },
  { key: 'compliance', Icon: IconShield, emoji: '🛡️' },
  { key: 'landingPage', Icon: IconGlobe, emoji: '🌐' },
  { key: 'apiManagement', Icon: IconSettings, emoji: '⚙️' },
];

export default function Sidebar({ activeModule, onModuleChange, collapsed, onToggle }) {
  const { t } = useI18n();
  const { theme, changeTheme, themes } = useTheme();
  const [showThemes, setShowThemes] = useState(false);

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-[260px]'}`}
      style={{ background: 'var(--bg-sidebar)', borderRight: '1px solid var(--border-subtle)' }}
    >
      {/* Logo */}
      <div className="flex items-center h-14 px-4 shrink-0" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <button onClick={onToggle} className="w-8 h-8 flex items-center justify-center rounded-lg transition-all" style={{ color: 'var(--text-tertiary)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-raised)'; e.currentTarget.style.color = 'var(--accent-light)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; }}>
          <IconMenu size={16} />
        </button>
        {!collapsed && (
          <div className="ml-3 animate-fade-in">
            <div className="text-sm font-bold text-gradient tracking-tight">AI CROSS</div>
            <div className="text-[10px] font-medium" style={{ color: 'var(--text-tertiary)' }}>全域一体化平台</div>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        <div className="space-y-0.5">
          {menuItems.map(({ key, Icon }) => {
            const isActive = activeModule === key;
            return (
              <button key={key} onClick={() => onModuleChange(key)}
                className={`w-full flex items-center gap-3 rounded-xl transition-all duration-200 group ${collapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5'}`}
                style={{
                  background: isActive ? 'var(--accent-muted)' : 'transparent',
                  color: isActive ? 'var(--accent-light)' : 'var(--text-secondary)',
                }}
                onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'var(--bg-raised)'; e.currentTarget.style.color = 'var(--text-primary)'; }}}
                onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}}
                title={collapsed ? t(`nav.${key}`) : ''}>
                <span className="shrink-0 relative">
                  <Icon size={18} />
                  {isActive && <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-[3px] h-3.5 rounded-full" style={{ background: 'var(--accent)' }} />}
                </span>
                {!collapsed && <span className="text-[13px] font-medium truncate">{t(`nav.${key}`)}</span>}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom: Theme */}
      <div className="px-2 pb-3 shrink-0" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <div className="relative pt-2">
          <button onClick={() => setShowThemes(!showThemes)}
            className={`w-full flex items-center gap-3 rounded-xl transition-all duration-200 ${collapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5'}`}
            style={{ color: 'var(--text-tertiary)' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-raised)'; e.currentTarget.style.color = 'var(--accent-light)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; }}>
            <IconPalette size={18} />
            {!collapsed && <span className="text-[13px] font-medium">{t('common.theme')}</span>}
          </button>

          {showThemes && (
            <div className="absolute bottom-full left-0 mb-2 rounded-xl p-1.5 z-50 animate-scale-in"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', boxShadow: 'var(--shadow-lg)', width: collapsed ? '200px' : '100%', left: collapsed ? '72px' : '0' }}>
              <div className="text-[10px] font-semibold uppercase px-2.5 py-1.5 mb-0.5" style={{ color: 'var(--text-tertiary)', letterSpacing: '0.06em' }}>主题</div>
              {themes.map(t => (
                <button key={t.id} onClick={() => { changeTheme(t.id); setShowThemes(false); }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition-all duration-150"
                  style={{ background: theme === t.id ? 'var(--accent-muted)' : 'transparent', color: theme === t.id ? 'var(--accent-light)' : 'var(--text-secondary)' }}
                  onMouseEnter={e => { if (theme !== t.id) e.currentTarget.style.background = 'var(--bg-raised)'; }}
                  onMouseLeave={e => { if (theme !== t.id) e.currentTarget.style.background = 'transparent'; }}>
                  <div className="flex gap-1">
                    {t.preview.map((c, i) => <div key={i} className="w-3 h-3 rounded-full border border-white/10" style={{ background: c }} />)}
                  </div>
                  <span className="text-xs font-medium">{t.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {!collapsed && <div className="text-center pt-1"><span className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>v3.0</span></div>}
      </div>
    </aside>
  );
}
