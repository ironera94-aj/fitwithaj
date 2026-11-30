export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2
          className="theme-display font-semibold tracking-tight text-[var(--text)]"
          style={{ fontSize: 'calc(1.375rem * var(--heading-scale, 1.15))' }}
        >
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </div>
  );
}
