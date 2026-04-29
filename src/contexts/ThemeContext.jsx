import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const themes = [
  { id: 'obsidian', name: '曜石黑', nameEn: 'Obsidian', icon: '◼', preview: ['#09090b', '#6366f1', '#a78bfa'] },
  { id: 'snow', name: '极光白', nameEn: 'Snow', icon: '◻', preview: ['#ffffff', '#4f46e5', '#8b5cf6'] },
  { id: 'deepblue', name: '深海蓝', nameEn: 'Deep Blue', icon: '🔵', preview: ['#020617', '#3b82f6', '#60a5fa'] },
  { id: 'emerald', name: '翡翠绿', nameEn: 'Emerald', icon: '🟢', preview: ['#022c22', '#10b981', '#34d399'] },
  { id: 'rose', name: '玫瑰粉', nameEn: 'Rose', icon: '🔴', preview: ['#1c1017', '#ec4899', '#f472b6'] },
  { id: 'amber', name: '琥珀金', nameEn: 'Amber', icon: '🟡', preview: ['#1c1508', '#f59e0b', '#fbbf24'] },
];

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('app_theme') || 'obsidian');

  const changeTheme = useCallback((newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('app_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, changeTheme, themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export { themes };
