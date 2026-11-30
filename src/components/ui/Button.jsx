const VARIANTS = {
  primary:
    'theme-btn-primary font-semibold shadow-sm hover:shadow-[var(--glow)] focus-visible:ring-[var(--accent)]',
  secondary:
    'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--row-hover)] focus-visible:ring-[var(--accent)]',
  destructive:
    'bg-rose-600 text-white font-semibold hover:bg-rose-500 focus-visible:ring-rose-500',
  ghost:
    'text-[var(--text-muted)] hover:bg-[var(--row-hover)] hover:text-[var(--text)] focus-visible:ring-[var(--accent)]',
};

const SIZES = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs gap-1.5',
  md: 'min-h-[44px] sm:min-h-[40px] px-4 py-2 text-sm gap-2',
  lg: 'min-h-[48px] px-5 py-3 text-sm gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  style,
  ...props
}) {
  return (
    <button
      type={type}
      style={{ borderRadius: 'var(--radius, 12px)', ...style }}
      className={`inline-flex items-center justify-center font-medium transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
