export const BRAND_PRESET_SWATCHES = [
  '#C6FF3D', // Electric Lime
  '#3B3C7E', // Royal Indigo
  '#D4AF37', // Obsidian Gold
  '#3DDC97', // Emerald Luxe
  '#6366F1', // Indigo Pulse
  '#F97316', // Athletic Orange
  '#EC4899', // Magenta Energy
  '#0EA5E9', // Sky Blue
];

export function normalizeHex(hex) {
  if (typeof hex !== 'string') return null;
  let cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    cleaned = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  return `#${cleaned.toUpperCase()}`;
}

export function isValidHex(hex) {
  return normalizeHex(hex) !== null;
}

export function hexToRgb(hex) {
  const norm = normalizeHex(hex) || '#C6FF3D';
  const num = parseInt(norm.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const light = Math.max(0, Math.min(100, l)) / 100;

  const a = sat * Math.min(light, 1 - light);
  const f = (n) => {
    const k = (n + hue / 30) % 12;
    const color = light - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color);
  };

  return rgbToHex(f(0), f(8), f(4));
}

export function hexToHsl(hex) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

export function getRelativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hexA, hexB) {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const bright = Math.max(lumA, lumB);
  const dark = Math.min(lumA, lumB);
  return (bright + 0.05) / (dark + 0.05);
}

export function pickReadableContrast(bgHex) {
  const whiteContrast = getContrastRatio('#FFFFFF', bgHex);
  const darkContrast = getContrastRatio('#0A0A0F', bgHex);
  return darkContrast >= whiteContrast ? '#0A0A0F' : '#FFFFFF';
}

/**
 * Nudge a foreground/border hex color in small lightness steps until it meets
 * `minRatio` against every background in `backgrounds`.
 */
function ensureContrast(fgHex, backgrounds, minRatio, direction = 'auto') {
  const passesAll = (candidate) =>
    backgrounds.every((bg) => getContrastRatio(candidate, bg) >= minRatio);

  if (passesAll(fgHex)) return { hex: fgHex, adjusted: false };

  const { h, s, l } = hexToHsl(fgHex);
  const avgBgLum =
    backgrounds.reduce((acc, bg) => acc + getRelativeLuminance(bg), 0) /
    backgrounds.length;
  const goLighter =
    direction === 'lighter' || (direction === 'auto' && avgBgLum < 0.25);

  let nextL = l;
  for (let step = 0; step < 50; step++) {
    nextL = goLighter ? Math.min(98, nextL + 2) : Math.max(4, nextL - 2);
    const candidate = hslToHex(h, s, nextL);
    if (passesAll(candidate)) {
      return { hex: candidate, adjusted: true };
    }
    if (nextL === 98 || nextL === 4) break;
  }

  // Fallback with reduced saturation if pure hue couldn't hit ratio
  const fallback = goLighter ? hslToHex(h, Math.min(s, 20), 92) : hslToHex(h, Math.min(s, 20), 12);
  if (passesAll(fallback)) return { hex: fallback, adjusted: true };
  return { hex: goLighter ? '#F8FAFC' : '#0F172A', adjusted: true };
}

export function generateBrandTokens(rawHex, isDark, tinted = true) {
  const baseHex = normalizeHex(rawHex) || '#C6FF3D';
  const { h, s, l } = hexToHsl(baseHex);
  const useTint = tinted && s > 2;
  const bgHue = useTint ? h : 0;
  const satScale = useTint ? 1 : 0;

  // Base surfaces (distinct bg vs surface in both modes)
  const bgHex = isDark
    ? hslToHex(bgHue, Math.round(28 * satScale), 7)
    : hslToHex(bgHue, Math.round(30 * satScale), 94);

  const surfaceSolid = isDark
    ? hslToHex(bgHue, Math.round(24 * satScale), 11)
    : '#FFFFFF';

  const surface2 = isDark
    ? hslToHex(bgHue, Math.round(22 * satScale), 15)
    : hslToHex(bgHue, Math.round(28 * satScale), 97);

  // Borders: start with requested HSL, then enforce >= 3.0:1 against both bg & surface
  const rawBorder = isDark
    ? hslToHex(bgHue, Math.round(18 * satScale), 24)
    : hslToHex(bgHue, Math.round(22 * satScale), 82);

  const borderRes = ensureContrast(
    rawBorder,
    [bgHex, surfaceSolid],
    3.0,
    isDark ? 'lighter' : 'darker'
  );
  const borderHex = borderRes.hex;

  // Text & muted text: enforce >= 4.5:1 against both bg & surface
  const rawText = isDark
    ? hslToHex(bgHue, Math.round(15 * satScale), 94)
    : hslToHex(bgHue, Math.round(45 * satScale), 11);
  const textHex = ensureContrast(
    rawText,
    [bgHex, surfaceSolid],
    4.5,
    isDark ? 'lighter' : 'darker'
  ).hex;

  const rawMuted = isDark
    ? hslToHex(bgHue, Math.round(12 * satScale), 68)
    : hslToHex(bgHue, Math.round(18 * satScale), 36);
  const textMutedHex = ensureContrast(
    rawMuted,
    [bgHex, surfaceSolid, surface2],
    4.5,
    isDark ? 'lighter' : 'darker'
  ).hex;

  // Sidebar tokens (always deep dark rail)
  const sidebarBg = hslToHex(bgHue, Math.round(45 * satScale), isDark ? 8 : 10);
  const rawSidebarText = hslToHex(bgHue, Math.round(20 * satScale), 85);
  const sidebarText = ensureContrast(
    rawSidebarText,
    [sidebarBg],
    4.5,
    'lighter'
  ).hex;

  const rawSidebarMuted = hslToHex(bgHue, Math.round(18 * satScale), 68);
  const sidebarMuted = ensureContrast(
    rawSidebarMuted,
    [sidebarBg],
    4.5,
    'lighter'
  ).hex;

  // Accent: darken in light mode or lighten in dark mode until >= 4.5:1 on both bg & surface
  let effectiveAccent = baseHex;
  let adjustedForLight = false;
  let adjustedForDark = false;

  if (!isDark) {
    const res = ensureContrast(baseHex, [surfaceSolid, bgHex], 4.5, 'darker');
    effectiveAccent = res.hex;
    adjustedForLight = res.adjusted;
  } else {
    // Lift dark brand colors (like #3b3c7e) into readable ~65-72% range while keeping hue
    const targetStart =
      l < 55
        ? hslToHex(h, s <= 2 ? 0 : Math.min(85, Math.max(s, 42)), 66)
        : baseHex;
    const res = ensureContrast(targetStart, [surfaceSolid, bgHex], 4.5, 'lighter');
    effectiveAccent = res.hex;
    adjustedForDark = effectiveAccent !== baseHex;
  }

  const effHsl = hexToHsl(effectiveAccent);
  const accentContrast = pickReadableContrast(effectiveAccent);
  const { r: ar, g: ag, b: ab } = hexToRgb(effectiveAccent);

  const accentSoft = isDark
    ? hslToHex(effHsl.h, Math.round(Math.min(50, effHsl.s) * satScale + (useTint ? 15 : 0)), 18)
    : hslToHex(effHsl.h, useTint ? 60 : 0, 92);

  const accentSoftText = ensureContrast(
    effectiveAccent,
    [accentSoft],
    4.5,
    isDark ? 'lighter' : 'darker'
  ).hex;

  const gradStart = hslToHex(effHsl.h, effHsl.s, Math.min(82, effHsl.l + 8));
  const gradEnd = hslToHex(effHsl.h, effHsl.s, Math.max(20, effHsl.l - 10));
  const secondary = hslToHex(
    (effHsl.h + 38) % 360,
    Math.max(38, Math.min(82, effHsl.s || 60)),
    isDark ? 66 : 42
  );

  const { r: tr, g: tg, b: tb } = hexToRgb(textHex);

  const tokens = {
    '--bg': bgHex,
    '--surface': surfaceSolid,
    '--surface-solid': surfaceSolid,
    '--surface-2': surface2,
    '--border': borderHex,
    '--border-subtle': borderHex,
    '--text': textHex,
    '--text-muted': textMutedHex,
    '--accent': effectiveAccent,
    '--accent-contrast': accentContrast,
    '--accent-soft': accentSoft,
    '--accent-soft-text': accentSoftText,
    '--accent-gradient': `linear-gradient(135deg, ${gradStart}, ${gradEnd})`,
    '--glow': `0 0 28px rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.22 : 0.16})`,
    '--secondary': secondary,
    '--sidebar-bg': sidebarBg,
    '--sidebar-text': sidebarText,
    '--sidebar-muted': sidebarMuted,
    '--row-hover': isDark
      ? 'rgba(255, 255, 255, 0.06)'
      : `rgba(${ar}, ${ag}, ${ab}, 0.06)`,
    '--card-highlight': isDark
      ? 'inset 0 1px 0 rgba(255, 255, 255, 0.07)'
      : 'inset 0 1px 0 rgba(255, 255, 255, 0.9)',
    '--card-shadow': isDark
      ? '0 14px 36px -14px rgba(0, 0, 0, 0.7)'
      : '0 10px 28px -10px rgba(15, 23, 42, 0.12), 0 2px 6px -2px rgba(15, 23, 42, 0.06)',
    '--scrollbar-track': 'transparent',
    '--scrollbar-thumb': isDark
      ? 'rgba(255, 255, 255, 0.2)'
      : `rgba(${tr}, ${tg}, ${tb}, 0.2)`,
    '--scrollbar-thumb-hover': isDark
      ? `rgba(${ar}, ${ag}, ${ab}, 0.42)`
      : `rgba(${tr}, ${tg}, ${tb}, 0.35)`,
  };

  const contrastBodyText = Number(getContrastRatio(textHex, surfaceSolid).toFixed(2));
  const contrastMutedOnBg = Number(getContrastRatio(textMutedHex, bgHex).toFixed(2));
  const contrastMutedOnCard = Number(getContrastRatio(textMutedHex, surfaceSolid).toFixed(2));
  const contrastAccentOnBg = Number(getContrastRatio(effectiveAccent, surfaceSolid).toFixed(2));
  const contrastTextOnAccent = Number(getContrastRatio(accentContrast, effectiveAccent).toFixed(2));
  const contrastBorderOnCard = Number(getContrastRatio(borderHex, surfaceSolid).toFixed(2));
  const contrastBorderOnBg = Number(getContrastRatio(borderHex, bgHex).toFixed(2));
  const contrastSidebarIcons = Number(getContrastRatio(sidebarMuted, sidebarBg).toFixed(2));
  const contrastSidebarText = Number(getContrastRatio(sidebarText, sidebarBg).toFixed(2));

  return {
    tokens,
    meta: {
      baseHex,
      effectiveAccent,
      accentContrast,
      surfaceSolid,
      bgHex,
      adjustedForLight,
      adjustedForDark,
      bordersAdjusted: borderRes.adjusted,
      contrastBodyText,
      contrastMutedText: Math.min(contrastMutedOnBg, contrastMutedOnCard),
      contrastAccentOnBg,
      contrastTextOnAccent,
      contrastBorders: Math.min(contrastBorderOnCard, contrastBorderOnBg),
      contrastSidebarIcons,
      contrastSidebarText,
    },
  };
}

export function extractDominantColorsFromDataUrl(dataUrl, count = 5) {
  return new Promise((resolve) => {
    if (!dataUrl) {
      resolve([]);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const buckets = new Map();
        const fallbackBuckets = new Map();

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 128) continue;

          const qr = Math.round(r / 24) * 24;
          const qg = Math.round(g / 24) * 24;
          const qb = Math.round(b / 24) * 24;
          const key = `${qr},${qg},${qb}`;
          fallbackBuckets.set(key, (fallbackBuckets.get(key) || 0) + 1);

          const isNearWhite = r > 240 && g > 240 && b > 240;
          const isNearBlack = r < 18 && g < 18 && b < 18;
          if (!isNearWhite && !isNearBlack) {
            buckets.set(key, (buckets.get(key) || 0) + 1);
          }
        }

        const source = buckets.size > 0 ? buckets : fallbackBuckets;
        const sorted = Array.from(source.entries()).sort((a, b) => b[1] - a[1]);

        const chosen = [];
        for (const [key] of sorted) {
          const [r, g, b] = key.split(',').map(Number);
          const hex = rgbToHex(r, g, b);
          const tooClose = chosen.some((prev) => {
            const pr = hexToRgb(prev);
            const dist = Math.hypot(pr.r - r, pr.g - g, pr.b - b);
            return dist < 42;
          });
          if (!tooClose) {
            chosen.push(hex);
          }
          if (chosen.length >= count) break;
        }

        resolve(chosen);
      } catch {
        resolve([]);
      }
    };
    img.onerror = () => resolve([]);
    img.src = dataUrl;
  });
}
