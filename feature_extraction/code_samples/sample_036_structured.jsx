import React, { useMemo } from 'react';

const DEFAULT_PAGE_SIZES = [10, 25, 50, 100];

function buildPageRange(currentPage, totalPages, siblingCount = 1) {
  if (totalPages <= 1) return [1];
  const pages = new Set([1, totalPages]);
  for (let p = currentPage - siblingCount; p <= currentPage + siblingCount; p += 1) {
    if (p > 1 && p < totalPages) pages.add(p);
  }
  const sorted = Array.from(pages).sort((a, b) => a - b);
  const tokens = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) tokens.push('ellipsis');
    tokens.push(sorted[i]);
  }
  return tokens;
}

function PageButton({ label, active, disabled, onClick, ariaLabel }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-current={active ? 'page' : undefined}
      className={active ? 'pg-btn pg-btn-active' : 'pg-btn'}
    >
      {label}
    </button>
  );
}

export function PaginationControls({ totalItems, pageSize, currentPage, pageSizeOptions = DEFAULT_PAGE_SIZES, onPageChange, onPageSizeChange }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const tokens = useMemo(() => buildPageRange(safePage, totalPages), [safePage, totalPages]);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safePage * pageSize);

  return (
    <nav className="pg-bar" aria-label="Pagination">
      <span className="pg-summary">
        Showing {startItem}-{endItem} of {totalItems}
      </span>
      <div className="pg-pages">
        <PageButton label="Prev" disabled={safePage <= 1} onClick={() => onPageChange(safePage - 1)} ariaLabel="Previous page" />
        {tokens.map((token, idx) =>
          token === 'ellipsis' ? (
            <span key={`gap-${idx}`} className="pg-ellipsis">...</span>
          ) : (
            <PageButton key={token} label={token} active={token === safePage} onClick={() => onPageChange(token)} ariaLabel={`Page ${token}`} />
          )
        )}
        <PageButton label="Next" disabled={safePage >= totalPages} onClick={() => onPageChange(safePage + 1)} ariaLabel="Next page" />
      </div>
      <label className="pg-size">
        Rows
        <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
          {pageSizeOptions.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </label>
    </nav>
  );
}
