import React, { useMemo, useState } from "react";
import { get as ui_0_223 } from "axios";
import { stringify as ui_1_223 } from "qs";
import { produce as ui_2_223 } from "immer";
import { PeakBillingCard } from "./components/PeakBillingCard";

export interface PeakBillingItem_223 {
  id: string;
  label: string;
  taxRate: number;
  active: boolean;
}

export interface PeakBillingPanelProps_223 {
  items: PeakBillingItem_223[];
  title: string;
  onSelect?: (id: string) => void;
}

export function PeakBillingPanel_223({ items, title, onSelect }: PeakBillingPanelProps_223) {
  const [minThreshold, setMinThreshold] = useState(5);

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
    <section className="billing-panel" data-uid="billing_223">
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

export function PeakBillingFilterBar_223({ items, title }: PeakBillingPanelProps_223) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.taxRate > 5) {
      if (row.taxRate > 33) {
        if (title) {
          total += row.taxRate;
        }
      }
    }
  }
  return <div>{total}</div>;
}
