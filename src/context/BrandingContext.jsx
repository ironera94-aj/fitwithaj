import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getBrandingByteSize } from '../utils/imageUtils';

export const BRANDING_STORAGE_KEY = 'fitwithaj-branding';

export const DEFAULT_BRANDING = {
  mainLogo: null,
  iconLogo: null,
  darkBgLogo: null,
};

function loadInitialBranding() {
  try {
    const raw = localStorage.getItem(BRANDING_STORAGE_KEY);
    if (!raw) return DEFAULT_BRANDING;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_BRANDING;
    return {
      mainLogo: typeof parsed.mainLogo === 'string' ? parsed.mainLogo : null,
      iconLogo: typeof parsed.iconLogo === 'string' ? parsed.iconLogo : null,
      darkBgLogo:
        typeof parsed.darkBgLogo === 'string' ? parsed.darkBgLogo : null,
    };
  } catch {
    return DEFAULT_BRANDING;
  }
}

const BrandingContext = createContext(null);

export function BrandingProvider({ children }) {
  const [branding, setBranding] = useState(loadInitialBranding);

  useEffect(() => {
    try {
      localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(branding));
    } catch {
      // Ignore quota errors cleanly; warning is shown via storageBytes
    }
  }, [branding]);

  // Update browser favicon and apple-touch-icon dynamically
  useEffect(() => {
    const favicon = document.querySelector('link[rel="icon"]');
    const appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
    if (branding.iconLogo) {
      if (favicon) favicon.setAttribute('href', branding.iconLogo);
      if (appleIcon) appleIcon.setAttribute('href', branding.iconLogo);
    } else {
      if (favicon) favicon.setAttribute('href', './favicon.svg');
      if (appleIcon) appleIcon.setAttribute('href', './icon-192.png');
    }
  }, [branding.iconLogo]);

  const storageBytes = useMemo(
    () => getBrandingByteSize(branding),
    [branding]
  );

  const updateLogo = (slot, dataUrl) => {
    setBranding((prev) => ({ ...prev, [slot]: dataUrl || null }));
  };

  const removeLogo = (slot) => {
    setBranding((prev) => ({ ...prev, [slot]: null }));
  };

  const resetBranding = () => {
    setBranding(DEFAULT_BRANDING);
  };

  const importBranding = (incoming) => {
    if (!incoming || typeof incoming !== 'object') return;
    setBranding({
      mainLogo:
        typeof incoming.mainLogo === 'string' ? incoming.mainLogo : null,
      iconLogo:
        typeof incoming.iconLogo === 'string' ? incoming.iconLogo : null,
      darkBgLogo:
        typeof incoming.darkBgLogo === 'string' ? incoming.darkBgLogo : null,
    });
  };

  return (
    <BrandingContext.Provider
      value={{
        branding,
        storageBytes,
        updateLogo,
        removeLogo,
        resetBranding,
        importBranding,
      }}
    >
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  const ctx = useContext(BrandingContext);
  if (!ctx) {
    throw new Error('useBranding must be used within a BrandingProvider');
  }
  return ctx;
}
