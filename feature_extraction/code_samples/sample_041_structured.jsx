import React from 'react';

const STATUS_META = {
  out: { label: 'Out of Stock', pillBg: '#fee2e2', pillText: '#991b1b', barColor: '#dc2626' },
  critical: { label: 'Critical Stock', pillBg: '#ffedd5', pillText: '#9a3412', barColor: '#ea580c' },
  low: { label: 'Reorder Soon', pillBg: '#fef3c7', pillText: '#92400e', barColor: '#d97706' },
  healthy: { label: 'In Stock', pillBg: '#dcfce7', pillText: '#166534', barColor: '#16a34a' },
};

function evaluateStockLevel(quantity, reorderPoint, maxCapacity) {
  const safeMax = Math.max(maxCapacity, 1);
  const ratio = Math.min(Math.max(quantity / safeMax, 0), 1);
  if (quantity <= 0) return { key: 'out', ratio, needsReorder: true };
  if (quantity <= reorderPoint * 0.5) return { key: 'critical', ratio, needsReorder: true };
  if (quantity <= reorderPoint) return { key: 'low', ratio, needsReorder: true };
  return { key: 'healthy', ratio, needsReorder: false };
}

function ReorderAlertTag({ visible, urgent, onRequestReorder }) {
  if (!visible) return null;
  const style = {
    backgroundColor: urgent ? '#b91c1c' : '#b45309',
    color: '#ffffff',
    border: 'none',
    borderRadius: 6,
    padding: '4px 10px',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  };
  return (
    <button type="button" onClick={onRequestReorder} style={style}>
      {urgent ? 'Urgent Reorder' : 'Reorder'}
    </button>
  );
}

export default function StockLevelIndicator({ sku, itemName, quantity, reorderPoint, maxCapacity = 100, onRequestReorder }) {
  const { key, ratio, needsReorder } = evaluateStockLevel(quantity, reorderPoint, maxCapacity);
  const meta = STATUS_META[key];

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12, maxWidth: 360 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{itemName}</div>
          <div style={{ fontSize: 12, color: '#6b7280' }}>SKU: {sku}</div>
        </div>
        <span style={{ backgroundColor: meta.pillBg, color: meta.pillText, padding: '2px 8px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
          {meta.label}
        </span>
      </div>
      <div style={{ height: 8, backgroundColor: '#f3f4f6', borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
        <div style={{ width: `${Math.round(ratio * 100)}%`, height: '100%', backgroundColor: meta.barColor }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#374151' }}>
        <span>{quantity} / {maxCapacity} units (min {reorderPoint})</span>
        <ReorderAlertTag
          visible={needsReorder}
          urgent={key === 'out' || key === 'critical'}
          onRequestReorder={() => onRequestReorder?.(sku, Math.max(maxCapacity - quantity, reorderPoint))}
        />
      </div>
    </div>
  );
}
