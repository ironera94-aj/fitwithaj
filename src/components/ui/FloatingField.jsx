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
          style={{
            borderRadius: 'var(--radius, 12px)',
            minHeight: 'var(--input-height, 2.75rem)',
          }}
          className="peer w-full border border-[var(--border)] bg-[var(--surface)] px-3.5 pt-5 pb-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] transition-all outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          {...props}
        />
        <label
          htmlFor={inputId}
          className="pointer-events-none absolute top-2 left-3.5 origin-left text-[11px] font-medium text-[var(--text-muted)] transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[var(--accent)]"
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
          style={{
            borderRadius: 'var(--radius, 12px)',
            minHeight: 'var(--input-height, 2.75rem)',
          }}
          className="w-full border border-[var(--border)] bg-[var(--surface-solid)] px-3.5 pt-5 pb-2 text-sm text-[var(--text)] transition-all outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          {...props}
        >
          {children}
        </select>
        <label
          htmlFor={selectId}
          className="pointer-events-none absolute top-2 left-3.5 text-[11px] font-medium text-[var(--text-muted)]"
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
          style={{ borderRadius: 'var(--radius, 12px)' }}
          className="peer w-full border border-[var(--border)] bg-[var(--surface)] px-3.5 pt-6 pb-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] transition-all outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          {...props}
        />
        <label
          htmlFor={areaId}
          className="pointer-events-none absolute top-2 left-3.5 text-[11px] font-medium text-[var(--text-muted)] transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[var(--accent)]"
        >
          {label}
        </label>
      </div>
      {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
}
