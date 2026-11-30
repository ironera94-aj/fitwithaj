import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadFontStyle, loadPremiumDisplayFont } from '../fonts';
import { generateBrandTokens, normalizeHex } from '../utils/brandTheme';

export const STANDARD_THEMES = [
  {
    id: 'dark',
    name: 'Electric Lime',
    subtitle: 'High-energy dark',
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
    name: 'Clean Slate',
    subtitle: 'Crisp daylight',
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
];

export const ALL_THEMES = [...STANDARD_THEMES, ...PREMIUM_THEMES];

export const FONT_STYLES = [
  {
    id: 'modern-sans',
    name: 'Modern Sport',
    description: 'Poppins headings with crisp Inter body',
    body: "'Inter', 'Noto Sans Devanagari', system-ui, -apple-system, sans-serif",
    display: "'Poppins', 'Inter', 'Noto Sans Devanagari', system-ui, sans-serif",
    sample: 'FitWithAj · ₹1,500',
  },
  {
    id: 'bold-athletic',
    name: 'Bold Athletic',
    description: 'Oswald display with DM Sans body',
    body: "'DM Sans', 'Noto Sans Devanagari', system-ui, -apple-system, sans-serif",
    display: "'Oswald', 'DM Sans', 'Noto Sans Devanagari', system-ui, sans-serif",
    sample: 'FitWithAj · ₹1,500',
  },
  {
    id: 'editorial-serif',
    name: 'Editorial Serif',
    description: 'Playfair Display & Cormorant with Inter body',
    body: "'Inter', 'Noto Sans Devanagari', system-ui, -apple-system, sans-serif",
    display: "'Playfair Display', 'Cormorant Garamond', Georgia, serif",
    sample: 'FitWithAj · ₹1,500',
  },
  {
    id: 'geometric-tech',
    name: 'Geometric Tech',
    description: 'Space Grotesk display with Manrope body',
    body: "'Manrope', 'Noto Sans Devanagari', system-ui, -apple-system, sans-serif",
    display: "'Space Grotesk', 'Manrope', 'Noto Sans Devanagari', system-ui, sans-serif",
    sample: 'FitWithAj · ₹1,500',
  },
  {
    id: 'warm-friendly',
    name: 'Warm Friendly',
    description: 'Nunito headings with clean Lato body',
    body: "'Lato', 'Noto Sans Devanagari', system-ui, -apple-system, sans-serif",
    display: "'Nunito', 'Lato', 'Noto Sans Devanagari', system-ui, sans-serif",
    sample: 'FitWithAj · ₹1,500',
  },
  {
    id: 'classic-system',
    name: 'Classic System',
    description: 'Native OS typography for zero-download speed',
    body: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    display: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    sample: 'FitWithAj · ₹1,500',
  },
];

export const DENSITY_MAP = {
  compact: {
    spaceUnit: '0.75rem',
    rowHeight: '0.625rem',
    cardPadding: '1rem',
    inputHeight: '2.375rem',
  },
  comfortable: {
    spaceUnit: '1rem',
    rowHeight: '1rem',
    cardPadding: '1.375rem',
    inputHeight: '2.75rem',
  },
  spacious: {
    spaceUnit: '1.25rem',
    rowHeight: '1.25rem',
    cardPadding: '1.75rem',
    inputHeight: '3rem',
  },
};

export const RADIUS_MAP = {
  sharp: '4px',
  default: '12px',
  round: '20px',
};

export const APPEARANCE_KEY = 'fitwithaj-appearance';

function getBrowserDefaultFontSize() {
  try {
    const osFont = parseFloat(
      window.getComputedStyle(document.documentElement).fontSize
    );
    if (!Number.isNaN(osFont) && osFont >= 13 && osFont <= 22) {
      return Math.round(osFont);
    }
  } catch {
    // Ignore
  }
  return 16;
}

function getOSReduceMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function getDefaultAppearance() {
  return {
    theme: 'dark',
    brandColor: '#C6FF3D',
    brandMode: 'auto', // 'dark' | 'light' | 'auto'
    brandTinted: true,
    font: 'modern-sans',
    fontSize: getBrowserDefaultFontSize(),
    headingScale: 1.15,
    tableScale: 1.0,
    density: 'comfortable',
    radius: 'default',
    reduceMotion: getOSReduceMotion(),
    highContrast: false,
    scrollbarStyle: 'auto-hide',
  };
}

function readInitialAppearance() {
  const defaults = getDefaultAppearance();
  try {
    const raw = window.localStorage.getItem(APPEARANCE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { ...defaults, ...parsed };
      }
    }

    // Migrate legacy separate keys on first load
    const legacyTheme =
      window.localStorage.getItem('fitwithaj_theme') ||
      window.localStorage.getItem('fitwithaj-theme');
    const legacyFont = window.localStorage.getItem('fitwithaj-font');
    const legacySize = window.localStorage.getItem('fitwithaj-font-size');

    const migrated = { ...defaults };
    if (legacyTheme) migrated.theme = JSON.parse(legacyTheme);
    if (legacyFont) migrated.font = JSON.parse(legacyFont);
    if (legacySize) {
      const n = Number(JSON.parse(legacySize));
      if (!Number.isNaN(n) && n >= 13 && n <= 22) migrated.fontSize = n;
    }

    window.localStorage.setItem(APPEARANCE_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return defaults;
  }
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [appearance, setAppearance] = useState(() => readInitialAppearance());
  const [osPrefersDark, setOsPrefersDark] = useState(() => {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setOsPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedThemeId =
    appearance.theme === 'auto'
      ? osPrefersDark
        ? 'dark'
        : 'light'
      : appearance.theme;

  const isCustomBrand = resolvedThemeId === 'custom';
  const customIsDark =
    appearance.brandMode === 'dark'
      ? true
      : appearance.brandMode === 'light'
      ? false
      : osPrefersDark;

  const customBrandResult = useMemo(() => {
    if (!isCustomBrand) return null;
    return generateBrandTokens(
      appearance.brandColor || '#C6FF3D',
      customIsDark,
      appearance.brandTinted !== false
    );
  }, [
    isCustomBrand,
    appearance.brandColor,
    customIsDark,
    appearance.brandTinted,
  ]);

  const activeTheme = isCustomBrand
    ? {
        id: 'custom',
        name: 'Brand',
        subtitle: 'Custom (from your brand color)',
        isDark: customIsDark,
        tier: 'standard',
        bg: customBrandResult.meta.bgHex,
        accent: customBrandResult.meta.effectiveAccent,
      }
    : ALL_THEMES.find((t) => t.id === resolvedThemeId) || ALL_THEMES[0];

  const activeFont =
    FONT_STYLES.find((f) => f.id === appearance.font) || FONT_STYLES[0];

  useEffect(() => {
    try {
      const payload = customBrandResult
        ? {
            ...appearance,
            _cachedCustomTokens: customBrandResult.tokens,
            _cachedCustomIsDark: customIsDark,
          }
        : appearance;
      window.localStorage.setItem(APPEARANCE_KEY, JSON.stringify(payload));
    } catch (error) {
      console.error('Error saving fitwithaj-appearance:', error);
    }

    const root = document.documentElement;
    root.setAttribute('data-theme', activeTheme.id);
    root.setAttribute('data-theme-tier', activeTheme.tier);
    root.setAttribute(
      'data-high-contrast',
      appearance.highContrast ? 'true' : 'false'
    );
    root.setAttribute(
      'data-reduce-motion',
      appearance.reduceMotion ? 'true' : 'false'
    );
    root.setAttribute(
      'data-scrollbar-style',
      appearance.scrollbarStyle || 'auto-hide'
    );

    if (activeTheme.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const BRAND_TOKEN_KEYS = [
      '--bg',
      '--surface',
      '--surface-solid',
      '--surface-2',
      '--border',
      '--border-subtle',
      '--text',
      '--text-muted',
      '--accent',
      '--accent-contrast',
      '--accent-soft',
      '--accent-soft-text',
      '--accent-gradient',
      '--glow',
      '--secondary',
      '--sidebar-bg',
      '--sidebar-text',
      '--sidebar-muted',
      '--row-hover',
      '--card-highlight',
      '--card-shadow',
      '--scrollbar-track',
      '--scrollbar-thumb',
      '--scrollbar-thumb-hover',
    ];

    if (customBrandResult) {
      Object.entries(customBrandResult.tokens).forEach(([key, val]) => {
        root.style.setProperty(key, val);
      });
    } else {
      BRAND_TOKEN_KEYS.forEach((key) => root.style.removeProperty(key));
    }

    const densityTokens =
      DENSITY_MAP[appearance.density] || DENSITY_MAP.comfortable;
    const radiusPx = RADIUS_MAP[appearance.radius] || RADIUS_MAP.default;

    root.style.setProperty('--base-font-size', `${appearance.fontSize}px`);
    root.style.setProperty('--heading-scale', String(appearance.headingScale));
    root.style.setProperty('--table-scale', String(appearance.tableScale));
    root.style.setProperty('--space-unit', densityTokens.spaceUnit);
    root.style.setProperty('--row-height', densityTokens.rowHeight);
    root.style.setProperty('--card-padding', densityTokens.cardPadding);
    root.style.setProperty('--input-height', densityTokens.inputHeight);
    root.style.setProperty('--radius', radiusPx);
    root.style.setProperty('--font-body', activeFont.body);

    // Allow explicit Font Style selection to override display font cleanly
    if (appearance.font !== 'modern-sans' || activeTheme.tier !== 'premium') {
      root.style.setProperty('--font-display', activeFont.display);
    } else {
      root.style.removeProperty('--font-display');
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', activeTheme.bg);
    }

    loadFontStyle(appearance.font);
    if (activeTheme.tier === 'premium') {
      loadPremiumDisplayFont();
    }
  }, [appearance, activeTheme, activeFont, customBrandResult, customIsDark]);

  const updateAppearance = (patch) => {
    setAppearance((prev) => ({ ...prev, ...patch }));
  };

  const setTheme = (themeId) => updateAppearance({ theme: themeId });

  const toggleTheme = () => {
    setAppearance((prev) => ({
      ...prev,
      theme: activeTheme.isDark ? 'light' : 'dark',
    }));
  };

  const resetAppearance = () => {
    const fresh = getDefaultAppearance();
    setAppearance(fresh);
    return fresh;
  };

  const importAppearance = (json) => {
    if (!json || typeof json !== 'object' || Array.isArray(json)) {
      return { ok: false, error: 'Invalid appearance JSON file.' };
    }
    const defaults = getDefaultAppearance();
    const next = {
      ...defaults,
      theme: typeof json.theme === 'string' ? json.theme : defaults.theme,
      brandColor: normalizeHex(json.brandColor) || defaults.brandColor,
      brandMode: ['dark', 'light', 'auto'].includes(json.brandMode)
        ? json.brandMode
        : defaults.brandMode,
      brandTinted:
        typeof json.brandTinted === 'boolean'
          ? json.brandTinted
          : defaults.brandTinted,
      font: typeof json.font === 'string' ? json.font : defaults.font,
      fontSize:
        Number(json.fontSize) >= 13 && Number(json.fontSize) <= 22
          ? Number(json.fontSize)
          : defaults.fontSize,
      headingScale: [1.0, 1.15, 1.3].includes(Number(json.headingScale))
        ? Number(json.headingScale)
        : defaults.headingScale,
      tableScale: [0.875, 1.0, 1.125].includes(Number(json.tableScale))
        ? Number(json.tableScale)
        : defaults.tableScale,
      density: DENSITY_MAP[json.density] ? json.density : defaults.density,
      radius: RADIUS_MAP[json.radius] ? json.radius : defaults.radius,
      reduceMotion: Boolean(json.reduceMotion),
      highContrast: Boolean(json.highContrast),
      scrollbarStyle: ['auto-hide', 'always', 'hidden'].includes(json.scrollbarStyle)
        ? json.scrollbarStyle
        : defaults.scrollbarStyle,
    };
    setAppearance(next);
    return { ok: true, appearance: next };
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: appearance.theme,
        activeTheme,
        activeFont,
        appearance,
        brandMeta: customBrandResult?.meta || null,
        updateAppearance,
        setTheme,
        toggleTheme,
        resetAppearance,
        importAppearance,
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
