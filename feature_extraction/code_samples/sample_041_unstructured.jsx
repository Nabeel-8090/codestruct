import React from 'react';

export default function StockLevelWidget({
  id, sku, name, qty, reserved, minLimit, maxCap, unit, urgentFlag, compactMode, onReorder,
}) {
  const available = (qty || 0) - (reserved || 0);
  const pct = maxCap > 0 ? Math.min(100, Math.max(0, Math.round((available / maxCap) * 100))) : 0;

  return (
    <div
      data-id={id}
      style={{
        border: available <= 0 ? '1px solid #ef4444' : available <= minLimit ? '1px solid #f59e0b' : '1px solid #d1d5db',
        borderRadius: 8,
        padding: compactMode ? 8 : 14,
        backgroundColor: available <= 0 ? '#fef2f2' : '#ffffff',
        maxWidth: 380,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div>
          <strong style={{ fontSize: compactMode ? 13 : 15 }}>{name || 'Unnamed Item'}</strong>
          <div style={{ fontSize: 11, color: '#6b7280' }}>{sku} {reserved > 0 ? `(${reserved} reserved)` : ''}</div>
        </div>
        <span style={{
          fontSize: 11,
          fontWeight: 700,
          padding: '2px 8px',
          borderRadius: 12,
          backgroundColor: available <= 0 ? '#fee2e2' : available <= minLimit * 0.5 ? '#ffedd5' : available <= minLimit ? '#fef3c7' : '#dcfce7',
          color: available <= 0 ? '#991b1b' : available <= minLimit * 0.5 ? '#9a3412' : available <= minLimit ? '#92400e' : '#166534',
        }}>
          {available <= 0 ? 'Out of Stock' : available <= minLimit * 0.5 ? 'Critical Stock' : available <= minLimit ? 'Reorder Soon' : 'In Stock'}
        </span>
      </div>
      <div style={{ height: compactMode ? 6 : 9, backgroundColor: '#e5e7eb', borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
        <div style={{
          width: `${pct}%`,
          height: '100%',
          backgroundColor: available <= 0 ? '#dc2626' : available <= minLimit * 0.5 ? '#ea580c' : available <= minLimit ? '#d97706' : '#16a34a',
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
        <span>{available} / {maxCap || 100} {unit || 'units'} (reorder @ {minLimit})</span>
        {available <= minLimit ? (
          <button
            type="button"
            onClick={() => onReorder && onReorder(sku, available <= 0 ? (maxCap || 100) : Math.max((maxCap || 100) - available, minLimit))}
            style={{
              backgroundColor: available <= minLimit * 0.5 || urgentFlag ? '#b91c1c' : '#d97706',
              color: '#fff', border: 'none', borderRadius: 5, padding: '4px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer',
            }}
          >
            {available <= minLimit * 0.5 || urgentFlag ? 'Urgent Reorder' : 'Reorder'}
          </button>
        ) : null}
      </div>
    </div>
  );
}
