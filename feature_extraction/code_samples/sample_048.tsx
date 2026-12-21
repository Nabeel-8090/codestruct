import React, { useMemo, useState } from "react";

export interface NovaBillingItem_48 {
  id: string;
  label: string;
  taxRate: number;
  active: boolean;
}

export interface NovaBillingPanelProps_48 {
  items: NovaBillingItem_48[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_48(items: NovaBillingItem_48[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.taxRate >= minVal ? entry.taxRate : 0), 0);
}

export function NovaBillingPanel_48({ items, title, onSelect }: NovaBillingPanelProps_48) {
  const [minThreshold, setMinThreshold] = useState(24);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.taxRate >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.taxRate, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="billing-panel" data-uid="billing_48">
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
              {entry.label} - {entry.taxRate}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
