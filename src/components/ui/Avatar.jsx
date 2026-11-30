export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function Avatar({ name, src, size = 'md', tone = 'lime', className = '' }) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-9 w-9 text-xs',
    lg: 'h-11 w-11 text-sm',
    xl: 'h-20 w-20 text-xl',
  };

  const tones = {
    lime: 'bg-lime-500/15 text-lime-700 ring-lime-600/20 dark:bg-[#C6FF3D]/15 dark:text-[#C6FF3D] dark:ring-[#C6FF3D]/25',
    orange:
      'bg-orange-500/15 text-orange-700 ring-orange-500/25 dark:bg-[#FF6B2C]/15 dark:text-[#FF6B2C] dark:ring-[#FF6B2C]/25',
    emerald:
      'bg-emerald-500/15 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25',
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Avatar'}
        className={`inline-block shrink-0 rounded-full object-cover ring-2 ring-white/20 ${
          sizes[size] || sizes.md
        } ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ring-1 ring-inset ${
        sizes[size] || sizes.md
      } ${tones[tone] || tones.lime} ${className}`}
    >
      {getInitials(name) || 'FA'}
    </span>
  );
}
