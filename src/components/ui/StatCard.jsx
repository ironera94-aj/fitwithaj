import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

function useCountUp(target, duration = 650) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const num = Number(target) || 0;
    let rafId;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(num * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return display;
}

export function StatCard({
  label,
  value,
  formatValue,
  icon: Icon,
  trend = '+12% this month',
  trendUp = true,
  sparklineData = [],
  useSecondaryColor = false,
  isSelected = false,
  onClick,
  delay = 0,
}) {
  const { activeTheme } = useTheme();
  const animatedNumber = useCountUp(value);
  const formatted = formatValue ? formatValue(animatedNumber) : animatedNumber;
  const strokeColor = useSecondaryColor
    ? activeTheme.secondary || activeTheme.accent
    : activeTheme.accent;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, delay, ease: [0.16, 1, 0.3, 1] }}
      whileTap={{ scale: 0.985 }}
      style={{
        borderRadius: 'var(--radius, 12px)',
        padding: 'var(--card-padding, 1.25rem)',
      }}
      className={`theme-card group relative flex h-full w-full flex-col justify-between overflow-hidden text-left transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none ${
        isSelected ? 'ring-2 ring-[var(--accent)]' : ''
      }`}
    >
      {/* Thin gradient top border */}
      <div
        className="theme-stat-top-bar pointer-events-none absolute inset-x-0 top-0"
        aria-hidden="true"
      />

      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          {label}
        </span>
        {Icon && (
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--accent-soft)] text-[var(--accent)]">
            <Icon className="h-4 w-4" strokeWidth={1.5} />
          </div>
        )}
      </div>

      <div className="relative mt-3 flex items-end justify-between gap-2">
        <div className="relative">
          {/* Faint accent glow behind large number */}
          <div
            className="pointer-events-none absolute -inset-2 rounded-full opacity-40 blur-xl"
            style={{ background: 'var(--accent-soft)' }}
            aria-hidden="true"
          />
          <p className="theme-display relative text-2xl font-semibold tracking-tight text-[var(--text)] tabular-nums sm:text-[26px]">
            {formatted}
          </p>
          <div className="relative mt-2 inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--text)]">
            {trendUp ? (
              <TrendingUp className="h-3 w-3 text-emerald-500" strokeWidth={1.5} />
            ) : (
              <TrendingDown className="h-3 w-3 text-amber-500" strokeWidth={1.5} />
            )}
            <span>{trend}</span>
          </div>
        </div>

        {sparklineData.length > 0 && (
          <div className="h-10 w-16 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData}>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={strokeColor}
                  strokeWidth={2}
                  fill={strokeColor}
                  fillOpacity={0.14}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <span className="mt-2.5 text-[11px] font-medium text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]">
        {isSelected ? 'Click to hide records' : 'Click to inspect records'}
      </span>
    </motion.button>
  );
}
