import { useState } from 'react';
import { useBranding } from '../../context/BrandingContext';
import { useGym } from '../../context/GymContext';
import { useTheme } from '../../context/ThemeContext';
import { FitWithAjLogo } from './FitWithAjLogo';

export function BrandLogo({
  variant = 'full',
  surface = 'auto',
  size = 36,
  showText = true,
  className = '',
  imgClassName = '',
}) {
  const { branding } = useBranding();
  const { gymSettings } = useGym();
  const { activeTheme } = useTheme();
  const [failedSrc, setFailedSrc] = useState(null);

  const isDarkSurface =
    surface === 'dark' || (surface === 'auto' && activeTheme?.isDark);

  const gymName = gymSettings?.gymName || 'FitWithAj';

  const preferredSrc =
    variant === 'icon'
      ? branding.iconLogo
      : isDarkSurface && branding.darkBgLogo
      ? branding.darkBgLogo
      : branding.mainLogo || branding.iconLogo;

  const usableSrc = preferredSrc && preferredSrc !== failedSrc ? preferredSrc : null;

  if (usableSrc) {
    if (variant === 'icon') {
      return (
        <img
          src={usableSrc}
          alt={gymName}
          onError={() => setFailedSrc(usableSrc)}
          style={{ width: size, height: size }}
          className={`shrink-0 rounded-xl object-contain ${imgClassName} ${className}`}
        />
      );
    }

    return (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <img
          src={usableSrc}
          alt={gymName}
          onError={() => setFailedSrc(usableSrc)}
          style={{ maxHeight: size }}
          className={`w-auto max-w-[160px] object-contain ${imgClassName}`}
        />
      </div>
    );
  }

  // Default FitWithAj dumbbell + text logo
  if (variant === 'icon' || !showText) {
    return <FitWithAjLogo size={size} className={`shrink-0 ${className}`} />;
  }

  const isDefaultName = gymName.trim().toLowerCase() === 'fitwithaj';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <FitWithAjLogo size={size} className="shrink-0" />
      <span className="font-heading whitespace-nowrap text-lg font-semibold tracking-tight text-current">
        {isDefaultName ? (
          <>
            Fit
            <span className="font-light opacity-75">With</span>
            <span className="text-[var(--accent)]">Aj</span>
          </>
        ) : (
          gymName
        )}
      </span>
    </div>
  );
}
