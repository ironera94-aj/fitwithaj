const FONT_LOADERS = {
  'modern-sans': () => import('./modern-sans.js'),
  'bold-athletic': () => import('./bold-athletic.js'),
  'editorial-serif': () => import('./editorial-serif.js'),
  'geometric-tech': () => import('./geometric-tech.js'),
  'warm-friendly': () => import('./warm-friendly.js'),
  'classic-system': () => import('./classic-system.js'),
};

const loadedStyles = new Set();
let devanagariLoaded = false;
let premiumDisplayLoaded = false;

export async function loadFontStyle(styleId) {
  const loader = FONT_LOADERS[styleId] || FONT_LOADERS['modern-sans'];
  if (loadedStyles.has(styleId)) return;
  try {
    await loader();
    loadedStyles.add(styleId);
  } catch {
    // Fallback stack stays readable even if dynamic import fails offline
  }
}

export function preloadFontStyle(styleId) {
  return loadFontStyle(styleId);
}

export async function loadDevanagariFont() {
  if (devanagariLoaded) return;
  try {
    await import('./devanagari.js');
    devanagariLoaded = true;
  } catch {
    // Fallback to OS Devanagari font
  }
}

export async function loadPremiumDisplayFont() {
  if (premiumDisplayLoaded) return;
  try {
    await import('./css/playfair-display.css');
    premiumDisplayLoaded = true;
  } catch {
    // Fallback to Georgia, serif
  }
}
