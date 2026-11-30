const TONES = {
  emerald: {
    pill: 'bg-emerald-500/15 text-emerald-800 ring-emerald-600/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  amber: {
    pill: 'bg-amber-500/15 text-amber-900 ring-amber-600/30 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/30',
    dot: 'bg-amber-600 dark:bg-amber-400',
  },
  rose: {
    pill: 'bg-rose-500/15 text-rose-800 ring-rose-600/30 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30',
    dot: 'bg-rose-600 dark:bg-rose-400',
  },
  lime: {
    pill: 'bg-[var(--accent-soft)] text-[var(--text)] ring-[var(--border)]',
    dot: 'bg-[var(--accent)]',
  },
  orange: {
    pill: 'bg-orange-500/15 text-orange-900 ring-orange-600/30 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-400/30',
    dot: 'bg-orange-600 dark:bg-orange-400',
  },
  sky: {
    pill: 'bg-sky-500/15 text-sky-900 ring-sky-600/30 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/30',
    dot: 'bg-sky-600 dark:bg-sky-400',
  },
  neutral: {
    pill: 'bg-[var(--accent-soft)] text-[var(--text)] ring-[var(--border)]',
    dot: 'bg-[var(--text-muted)]',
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
