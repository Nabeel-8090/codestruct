import React, { useState } from 'react';

export function PaginationControls(props) {
  const [hoverPage, setHoverPage] = useState(null);
  const total = props.totalItems || 0;
  const size = props.pageSize || 10;
  const maxP = Math.ceil(total / size) < 1 ? 1 : Math.ceil(total / size);
  const cur = props.currentPage > maxP ? maxP : props.currentPage < 1 ? 1 : props.currentPage;

  const list = [];
  for (let i = 1; i <= maxP; i += 1) {
    if (i === 1 || i === maxP || (i >= cur - 1 && i <= cur + 1)) {
      list.push(i);
    } else if (list[list.length - 1] !== '...') {
      list.push('...');
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '8px 0' }}>
      <span style={{ fontSize: '13px', color: '#4b5563' }}>
        {total === 0 ? 'Showing 0-0 of 0' : `Showing ${(cur - 1) * size + 1}-${cur * size > total ? total : cur * size} of ${total}`}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <button
          type="button"
          disabled={cur <= 1}
          onClick={() => { if (cur > 1) props.onPageChange(cur - 1); }}
          style={{ padding: '4px 10px', opacity: cur <= 1 ? 0.4 : 1, border: '1px solid #d1d5db', borderRadius: '4px' }}
        >
          Prev
        </button>
        {list.map((item, idx) =>
          item === '...' ? (
            <span key={`e-${idx}`} style={{ padding: '0 6px', color: '#6b7280' }}>...</span>
          ) : (
            <button
              key={item}
              type="button"
              onMouseEnter={() => setHoverPage(item)}
              onMouseLeave={() => setHoverPage(null)}
              onClick={() => { if (item !== cur) props.onPageChange(item); }}
              style={{
                padding: '4px 10px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                background: item === cur ? '#2563eb' : hoverPage === item ? '#f3f4f6' : '#ffffff',
                color: item === cur ? '#ffffff' : '#111827',
              }}
            >
              {item}
            </button>
          )
        )}
        <button
          type="button"
          disabled={cur >= maxP}
          onClick={() => { if (cur < maxP) props.onPageChange(cur + 1); }}
          style={{ padding: '4px 10px', opacity: cur >= maxP ? 0.4 : 1, border: '1px solid #d1d5db', borderRadius: '4px' }}
        >
          Next
        </button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ fontSize: '13px' }}>Rows</span>
        <select value={size} onChange={(e) => props.onPageSizeChange(parseInt(e.target.value, 10))}>
          {(props.pageSizeOptions || [10, 25, 50, 100]).map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
