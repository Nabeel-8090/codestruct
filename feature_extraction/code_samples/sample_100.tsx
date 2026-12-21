import React, { useMemo, useState } from "react";

export interface VertexOrderItem_100 {
  id: string;
  label: string;
  subtotal: number;
  active: boolean;
}

export interface VertexOrderPanelProps_100 {
  items: VertexOrderItem_100[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_100(items: VertexOrderItem_100[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.subtotal >= minVal ? entry.subtotal : 0), 0);
}

export function VertexOrderPanel_100({ items, title, onSelect }: VertexOrderPanelProps_100) {
  const [minThreshold, setMinThreshold] = useState(17);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.subtotal >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.subtotal, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="order-panel" data-uid="order_100">
      <header>
        <h2>{title}</h2>
        <span>{totalScore}</span>
      </header>
      <div>
        <button
          type="button"
          onClick={() => setMinThreshold((prev) => prev + 1)}
        >
          Raise Threshold
        </button>
      </div>
      <ul>
        {visibleItems.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              onClick={() => onSelect && onSelect(entry.id)}
            >
              {entry.label} - {entry.subtotal}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
