export function FitWithAjLogo({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="FitWithAj Dumbbell AJ Logo"
    >
      <defs>
        <linearGradient id="ajEmeraldGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Rounded playful squircle container */}
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#ajEmeraldGrad)" />

      {/* Left dumbbell weight plates */}
      <rect x="8" y="22" width="5" height="20" rx="2.5" fill="white" />
      <rect x="14" y="25" width="3.5" height="14" rx="1.75" fill="white" fillOpacity="0.88" />

      {/* Right dumbbell weight plates */}
      <rect x="51" y="22" width="5" height="20" rx="2.5" fill="white" />
      <rect x="46.5" y="25" width="3.5" height="14" rx="1.75" fill="white" fillOpacity="0.88" />

      {/* Dumbbell bar merged as crossbar */}
      <rect x="17" y="30" width="30" height="4" rx="2" fill="white" fillOpacity="0.92" />

      {/* Letter A (left-center, legs straddling the bar) */}
      <path
        d="M20 42L25.5 21H29L34.5 42"
        stroke="white"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Letter J (right-center, hooked neatly at bottom) */}
      <path
        d="M42.5 21V36.5C42.5 40 39.8 42.5 36.5 42.5C34.7 42.5 33.4 41.7 32.6 40.5"
        stroke="white"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
