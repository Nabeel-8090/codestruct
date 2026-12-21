import React, { useMemo, useState } from "react";
import { SyncBillingCard } from "./components/SyncBillingCard";

export interface SyncBillingItem_273 {
  id: string;
  label: string;
  taxRate: number;
  active: boolean;
}

export interface SyncBillingPanelProps_273 {
  items: SyncBillingItem_273[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_273(items: SyncBillingItem_273[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.taxRate >= minVal ? entry.taxRate : 0), 0);
}

function formatMetricLabel_273(value: number): string {
  if (value <= 25) {
    return "low";
  }
  return value >= 50 ? "high" : "normal";
}

export function SyncBillingPanel_273({ items, title, onSelect }: SyncBillingPanelProps_273) {
  const [minThreshold, setMinThreshold] = useState(25);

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
    <section className="billing-panel" data-uid="billing_273">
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
