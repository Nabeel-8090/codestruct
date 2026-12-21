import React, { useMemo, useState } from "react";
import { cloneDeep as ui_0_114 } from "lodash";
import { pipe as ui_1_114 } from "ramda";
import { PrimePaymentCard } from "./components/PrimePaymentCard";

export interface PrimePaymentItem_114 {
  id: string;
  label: string;
  feeCents: number;
  active: boolean;
}

export interface PrimePaymentPanelProps_114 {
  items: PrimePaymentItem_114[];
  title: string;
  onSelect?: (id: string) => void;
}

export function PrimePaymentPanel_114({ items, title, onSelect }: PrimePaymentPanelProps_114) {
  const [minThreshold, setMinThreshold] = useState(24);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.feeCents >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.feeCents, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="payment-panel" data-uid="payment_114">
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
              {entry.label} - {entry.feeCents}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PrimePaymentFilterBar_114({ items, title }: PrimePaymentPanelProps_114) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.feeCents > 24) {
      if (row.feeCents > 69) {
        if (title) {
          total += row.feeCents;
        }
      }
    }
  }
  return <div>{total}</div>;
}
