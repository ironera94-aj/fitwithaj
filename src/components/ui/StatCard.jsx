import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';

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
  accentColor = '#C6FF3D',
  isSelected = false,
  onClick,
  delay = 0,
}) {
  const animatedNumber = useCountUp(value);
  const formatted = formatValue ? formatValue(animatedNumber) : animatedNumber;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.16, 1, 0.3, 1] }}
      whileTap={{ scale: 0.985 }}
      className={`group relative w-full overflow-hidden rounded-2xl p-[1px] text-left transition-all focus-visible:ring-2 focus-visible:ring-[#C6FF3D] focus-visible:outline-none ${
        isSelected
          ? 'bg-gradient-to-br from-[#C6FF3D] via-[#C6FF3D]/40 to-transparent shadow-[0_0_28px_rgba(198,255,61,0.18)]'
          : 'bg-gradient-to-br from-slate-200 via-slate-200/60 to-transparent hover:from-lime-400/60 dark:from-white/20 dark:via-white/10 dark:to-white/5 dark:hover:from-[#C6FF3D]/50'
      }`}
    >
      <div className="flex h-full flex-col justify-between rounded-[15px] bg-white/95 p-5 backdrop-blur-xl dark:bg-[#111118]/95">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </span>
          {Icon && (
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-100/80 text-slate-700 transition-colors group-hover:border-lime-500/40 dark:border-white/10 dark:bg-white/[0.06] dark:text-[#C6FF3D]">
              <Icon className="h-4 w-4" strokeWidth={1.5} />
            </div>
          )}
        </div>

        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            <p className="font-heading text-2xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
              {formatted}
            </p>
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium dark:bg-white/[0.06]">
              {trendUp ? (
                <TrendingUp className="h-3 w-3 text-emerald-500 dark:text-[#C6FF3D]" strokeWidth={1.5} />
              ) : (
                <TrendingDown className="h-3 w-3 text-amber-500 dark:text-[#FF6B2C]" strokeWidth={1.5} />
              )}
              <span
                className={
                  trendUp
                    ? 'text-emerald-700 dark:text-[#C6FF3D]'
                    : 'text-amber-700 dark:text-[#FF6B2C]'
                }
              >
                {trend}
              </span>
            </div>
          </div>

          {sparklineData.length > 0 && (
            <div className="h-10 w-16 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineData}>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke={accentColor}
                    strokeWidth={1.8}
                    fill={accentColor}
                    fillOpacity={0.16}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <span className="mt-2.5 text-[11px] font-medium text-slate-400 transition-colors group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-[#C6FF3D]">
          {isSelected ? 'Click to hide records' : 'Click to inspect records'}
        </span>
      </div>
    </motion.button>
  );
}
