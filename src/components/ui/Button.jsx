const VARIANTS = {
  primary:
    'bg-[#C6FF3D] text-black font-semibold shadow-sm hover:bg-[#d2ff66] hover:shadow-[0_0_24px_rgba(198,255,61,0.35)] focus-visible:ring-[#C6FF3D]',
  secondary:
    'border border-slate-300 bg-white/80 text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-100 dark:hover:bg-white/10 focus-visible:ring-[#C6FF3D]',
  destructive:
    'bg-rose-600 text-white font-semibold hover:bg-rose-500 hover:shadow-[0_0_20px_rgba(244,63,94,0.35)] focus-visible:ring-rose-500',
  ghost:
    'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white focus-visible:ring-[#C6FF3D]',
};

const SIZES = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs rounded-xl gap-1.5',
  md: 'min-h-[44px] sm:min-h-[40px] px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'min-h-[48px] px-5 py-3 text-sm rounded-2xl gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-[#0A0A0F] disabled:cursor-not-allowed disabled:opacity-50 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
