import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const themes = [
  { id: 'midnight', name: '午夜深邃', nameEn: 'Midnight Pro', icon: '🌙', preview: ['#0a0e1a', '#818cf8', '#6366f1'] },
  { id: 'aurora', name: '极光清新', nameEn: 'Aurora Light', icon: '☀️', preview: ['#f8faff', '#6366f1', '#4f46e5'] },
  { id: 'cyber', name: '赛博霓虹', nameEn: 'Cyber Neon', icon: '💚', preview: ['#0c0c1d', '#00ffaa', '#00ccff'] },
  { id: 'sunset', name: '落日暖光', nameEn: 'Sunset Warm', icon: '🌅', preview: ['#1a1015', '#f472b6', '#fb923c'] },
  { id: 'ocean', name: '深海蔚蓝', nameEn: 'Ocean Breeze', icon: '🌊', preview: ['#0a1628', '#38bdf8', '#0ea5e9'] },
  { id: 'forest', name: '翡翠森林', nameEn: 'Emerald Forest', icon: '🌿', preview: ['#0a1a12', '#34d399', '#10b981'] },
];

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('app_theme') || 'midnight');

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
