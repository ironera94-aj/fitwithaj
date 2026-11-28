export function FloatingInput({
  label,
  error,
  className = '',
  id,
  ...props
}) {
  const inputId = id || `field-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className={className}>
      <div className="relative">
        <input
          id={inputId}
          placeholder=" "
          className="peer w-full rounded-xl border border-slate-200 bg-white/80 px-3.5 pt-5 pb-2 text-sm text-slate-900 transition-all outline-none focus:border-[#C6FF3D] focus:ring-2 focus:ring-[#C6FF3D]/25 dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
          {...props}
        />
        <label
          htmlFor={inputId}
          className="pointer-events-none absolute top-2 left-3.5 origin-left text-[11px] font-medium text-slate-500 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-lime-700 dark:text-slate-400 dark:peer-focus:text-[#C6FF3D]"
        >
          {label}
        </label>
      </div>
      {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
}

export function FloatingSelect({
  label,
  error,
  children,
  className = '',
  id,
  ...props
}) {
  const selectId = id || `select-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className={className}>
      <div className="relative">
        <select
          id={selectId}
          className="w-full rounded-xl border border-slate-200 bg-white/80 px-3.5 pt-5 pb-2 text-sm text-slate-900 transition-all outline-none focus:border-[#C6FF3D] focus:ring-2 focus:ring-[#C6FF3D]/25 dark:border-white/15 dark:bg-[#16161F] dark:text-white"
          {...props}
        >
          {children}
        </select>
        <label
          htmlFor={selectId}
          className="pointer-events-none absolute top-2 left-3.5 text-[11px] font-medium text-slate-500 dark:text-slate-400"
        >
          {label}
        </label>
      </div>
      {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
}

export function FloatingTextarea({
  label,
  error,
  className = '',
  id,
  ...props
}) {
  const areaId = id || `area-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className={className}>
      <div className="relative">
        <textarea
          id={areaId}
          placeholder=" "
          className="peer w-full rounded-xl border border-slate-200 bg-white/80 px-3.5 pt-6 pb-2 text-sm text-slate-900 transition-all outline-none focus:border-[#C6FF3D] focus:ring-2 focus:ring-[#C6FF3D]/25 dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
          {...props}
        />
        <label
          htmlFor={areaId}
          className="pointer-events-none absolute top-2 left-3.5 text-[11px] font-medium text-slate-500 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-lime-700 dark:text-slate-400 dark:peer-focus:text-[#C6FF3D]"
        >
          {label}
        </label>
      </div>
      {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
}
