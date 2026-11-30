import { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const STANDARD_THEMES = [
  {
    id: 'dark',
    name: 'Electric Lime (Dark)',
    isDark: true,
    tier: 'standard',
    bg: '#0A0A0F',
    surface: '#12121A',
    accent: '#C6FF3D',
    secondary: '#FF6B2C',
    text: '#F8FAFC',
  },
  {
    id: 'light',
    name: 'Clean Slate (Light)',
    isDark: false,
    tier: 'standard',
    bg: '#F8FAFC',
    surface: '#FFFFFF',
    accent: '#65A30D',
    secondary: '#EA580C',
    text: '#0F172A',
  },
];

export const PREMIUM_THEMES = [
  {
    id: 'obsidian-gold',
    name: 'Obsidian Gold',
    subtitle: 'Black & champagne gold',
    isDark: true,
    tier: 'premium',
    bg: '#0B0B0C',
    surface: '#151517',
    border: 'rgba(255,255,255,0.08)',
    accent: '#D4AF37',
    accentGradient: 'linear-gradient(135deg, #F5D77A, #B8892B)',
    accentContrast: '#1A1405',
    secondary: '#E5C158',
    text: '#F7F5F0',
  },
  {
    id: 'midnight-platinum',
    name: 'Midnight Platinum',
    subtitle: 'Deep navy & cool silver',
    isDark: true,
    tier: 'premium',
    bg: '#0A0D14',
    surface: '#121724',
    border: 'rgba(255,255,255,0.09)',
    accent: '#C9D1E0',
    accentGradient: 'linear-gradient(135deg, #E2E8F0, #94A3B8)',
    accentContrast: '#0A0D14',
    secondary: '#7C9CFF',
    text: '#F1F5F9',
  },
  {
    id: 'emerald-luxe',
    name: 'Emerald Luxe',
    subtitle: 'Forest noir & mint gold',
    isDark: true,
    tier: 'premium',
    bg: '#08110E',
    surface: '#0F1A16',
    border: 'rgba(255,255,255,0.09)',
    accent: '#3DDC97',
    accentGradient: 'linear-gradient(135deg, #6EE7B7, #10B981)',
    accentContrast: '#04110B',
    secondary: '#C8A96A',
    text: '#ECFDF5',
  },
  {
    id: 'rose-gold-noir',
    name: 'Rose Gold Noir',
    subtitle: 'Espresso dark & rose copper',
    isDark: true,
    tier: 'premium',
    bg: '#100B0C',
    surface: '#1B1415',
    border: 'rgba(255,255,255,0.09)',
    accent: '#E8B4A0',
    accentGradient: 'linear-gradient(135deg, #F3CDBD, #C98E7A)',
    accentContrast: '#1A0F0C',
    secondary: '#F3CDBD',
    text: '#FAF5F4',
  },
  {
    id: 'ivory-gold',
    name: 'Ivory Gold',
    subtitle: 'Warm ivory & espresso sidebar',
    isDark: false,
    tier: 'premium',
    bg: '#FAF7F2',
    surface: '#FFFFFF',
    border: '#EAE3D6',
    accent: '#B8892B',
    accentGradient: 'linear-gradient(135deg, #E5C158, #B8892B)',
    accentContrast: '#1A1405',
    secondary: '#926A1B',
    text: '#1C1917',
  },
  {
    id: 'pearl-slate',
    name: 'Pearl Slate',
    subtitle: 'Crisp pearl & indigo slate',
    isDark: false,
    tier: 'premium',
    bg: '#F4F6FA',
    surface: '#FFFFFF',
    border: '#E2E8F0',
    accent: '#1E293B',
    accentGradient: 'linear-gradient(135deg, #334155, #0F172A)',
    accentContrast: '#FFFFFF',
    secondary: '#6366F1',
    text: '#0F172A',
  },
];

export const ALL_THEMES = [...STANDARD_THEMES, ...PREMIUM_THEMES];

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('fitwithaj_theme', 'dark');

  const activeTheme =
    ALL_THEMES.find((t) => t.id === theme) || ALL_THEMES[0];

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', activeTheme.id);
    root.setAttribute('data-theme-tier', activeTheme.tier);

    if (activeTheme.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', activeTheme.bg);
    }
  }, [activeTheme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: activeTheme.id,
        activeTheme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
