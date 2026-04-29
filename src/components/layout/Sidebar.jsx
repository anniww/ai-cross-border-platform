import { useState } from 'react';
import { useI18n } from '../../i18n';

const menuItems = [
  { key: 'imageGen', icon: '🎨' },
  { key: 'seo', icon: '🔍' },
  { key: 'adCopy', icon: '📝' },
  { key: 'compliance', icon: '✅' },
  { key: 'landingPage', icon: '🌐' },
  { key: 'apiManagement', icon: '⚙️' },
];

export default function Sidebar({ activeModule, onModuleChange, collapsed, onToggle }) {
  const { t } = useI18n();

  return (
    <aside className={`fixed left-0 top-0 h-full bg-slate-800 text-white transition-all duration-300 z-40 flex flex-col ${collapsed ? 'w-16' : 'w-56'}`}>
      {/* Logo */}
      <div className="flex items-center h-14 px-3 border-b border-slate-700 shrink-0">
        <button onClick={onToggle} className="w-8 h-8 flex items-center justify-center rounded hover:bg-slate-700 text-lg">
          {collapsed ? '☰' : '✕'}
        </button>
        {!collapsed && <span className="ml-2 text-sm font-semibold truncate">AI 全域系统</span>}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2">
        {menuItems.map(item => (
          <button
            key={item.key}
            onClick={() => onModuleChange(item.key)}
            className={`w-full flex items-center px-3 py-2.5 text-sm transition-colors ${
              activeModule === item.key
                ? 'bg-indigo-600 text-white'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
            title={t(`nav.${item.key}`)}
          >
            <span className="text-lg w-8 text-center shrink-0">{item.icon}</span>
            {!collapsed && <span className="ml-2 truncate">{t(`nav.${item.key}`)}</span>}
          </button>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-slate-700 p-2 shrink-0">
        <div className={`text-xs text-slate-500 text-center ${collapsed ? 'hidden' : ''}`}>
          v1.0.0
        </div>
      </div>
    </aside>
  );
}
