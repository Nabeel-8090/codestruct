import React, { useMemo, useState } from "react";
import { unix as ui_0_498 } from "dayjs";
import { object as ui_1_498 } from "zod";
import { produce as ui_2_498 } from "immer";

export interface SparkBillingItem_498 {
  id: string;
  label: string;
  taxRate: number;
  active: boolean;
}

export interface SparkBillingPanelProps_498 {
  items: SparkBillingItem_498[];
  title: string;
  onSelect?: (id: string) => void;
}

export function SparkBillingPanel_498({ items, title, onSelect }: SparkBillingPanelProps_498) {
  const [minThreshold, setMinThreshold] = useState(22);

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
    <section className="billing-panel" data-uid="billing_498">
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

export function SparkBillingFilterBar_498({ items, title }: SparkBillingPanelProps_498) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.taxRate > 22) {
      if (row.taxRate > 59) {
        if (title) {
          total += row.taxRate;
        }
      }
    }
  }
  return <div>{total}</div>;
}
