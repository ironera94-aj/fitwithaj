const TONES = {
  emerald: {
    pill: 'bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
  },
  amber: {
    pill: 'bg-amber-500/12 text-amber-700 ring-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  rose: {
    pill: 'bg-rose-500/12 text-rose-700 ring-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
    dot: 'bg-rose-500 dark:bg-rose-400',
  },
  lime: {
    pill: 'bg-lime-500/15 text-lime-800 ring-lime-600/25 dark:bg-[#C6FF3D]/15 dark:text-[#C6FF3D] dark:ring-[#C6FF3D]/30',
    dot: 'bg-lime-600 dark:bg-[#C6FF3D]',
  },
  orange: {
    pill: 'bg-orange-500/12 text-orange-700 ring-orange-500/25 dark:bg-[#FF6B2C]/15 dark:text-[#FF6B2C] dark:ring-[#FF6B2C]/30',
    dot: 'bg-orange-500 dark:bg-[#FF6B2C]',
  },
  sky: {
    pill: 'bg-sky-500/12 text-sky-700 ring-sky-500/25 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/30',
    dot: 'bg-sky-500 dark:bg-sky-400',
  },
  neutral: {
    pill: 'bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:bg-white/10 dark:text-slate-300 dark:ring-white/15',
    dot: 'bg-slate-500 dark:bg-slate-400',
  },
};

export function Badge({ children, tone = 'neutral', dot = false, className = '' }) {
  const style = TONES[tone] || TONES.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style.pill} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />}
      {children}
    </span>
  );
}
