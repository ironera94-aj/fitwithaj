import { memo, useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const DataTable = memo(function DataTable({
  columns,
  data,
  rowKey = (row) => row.id,
  pageSize: initialPageSize = 8,
  renderMobileCard,
  onRowClick,
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(
    data.length > 100 ? Math.max(initialPageSize, 25) : initialPageSize
  );

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, safePage, pageSize]);

  return (
    <div className="space-y-4">
      {/* Desktop Table — zebra-free, hairline dividers, density-aware row height */}
      <div
        style={{ borderRadius: 'var(--radius, 12px)' }}
        className="theme-card hidden overflow-hidden md:block"
      >
        <div className="max-h-[600px] overflow-auto">
          <table
            className="w-full text-left"
            style={{ fontSize: 'calc(0.875rem * var(--table-scale, 1))' }}
          >
            <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--surface-solid)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    style={{
                      paddingTop: 'var(--row-height, 1rem)',
                      paddingBottom: 'var(--row-height, 1rem)',
                    }}
                    className={`px-5 ${col.headerClassName || ''}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {paginatedData.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`group transition-colors duration-200 hover:bg-[var(--row-hover)] ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={{
                        paddingTop: 'var(--row-height, 1rem)',
                        paddingBottom: 'var(--row-height, 1rem)',
                      }}
                      className={`px-5 text-[var(--text)] ${col.cellClassName || ''}`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="space-y-3 md:hidden">
        {paginatedData.map((row) =>
          renderMobileCard ? (
            <div key={rowKey(row)}>{renderMobileCard(row)}</div>
          ) : (
            <div key={rowKey(row)} className="theme-card rounded-2xl p-4">
              <div className="space-y-2">
                {columns.map((col) => (
                  <div
                    key={col.key}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      {col.header}
                    </span>
                    <div className="text-right text-[var(--text)]">
                      {col.render(row)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </div>

      {/* Pagination */}
      {(totalPages > 1 || data.length > 100) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span className="tabular-nums">
              Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, data.length)} of {data.length} records
            </span>
            {data.length > 100 && (
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Rows per page"
                className="rounded-lg border border-[var(--border)] bg-[var(--surface-solid)] px-2 py-1 text-xs text-[var(--text)]"
              >
                <option value={10}>10 / page</option>
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
              </select>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--row-hover)] disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <span className="px-2 font-semibold text-[var(--text)] tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--row-hover)] disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
