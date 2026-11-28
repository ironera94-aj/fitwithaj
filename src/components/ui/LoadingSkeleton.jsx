export function LoadingSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-2xl border border-slate-200/80 bg-white/60 p-5 dark:border-white/10 dark:bg-white/[0.04]"
          >
            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-white/10" />
            <div className="mt-5 h-7 w-16 rounded bg-slate-200 dark:bg-white/10" />
            <div className="mt-4 h-3 w-20 rounded bg-slate-200 dark:bg-white/10" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white/60 p-6 dark:border-white/10 dark:bg-white/[0.04]">
        <div className="space-y-3">
          {Array.from({ length: rows }).map((_, i) => (
            <div
              key={i}
              className="h-12 w-full rounded-xl bg-slate-100 dark:bg-white/[0.06]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
