import React, { useMemo, useState } from "react";
import { stringify as ui_0_239 } from "qs";
import { format as ui_1_239 } from "numeral";

export interface RelayPaymentItem_239 {
  id: string;
  label: string;
  feeCents: number;
  active: boolean;
}

export interface RelayPaymentPanelProps_239 {
  items: RelayPaymentItem_239[];
  title: string;
  onSelect?: (id: string) => void;
}

export function RelayPaymentPanel_239({ items, title, onSelect }: RelayPaymentPanelProps_239) {
  const [minThreshold, setMinThreshold] = useState(14);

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
    <section className="payment-panel" data-uid="payment_239">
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

export function RelayPaymentFilterBar_239({ items, title }: RelayPaymentPanelProps_239) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.feeCents > 14) {
      if (row.feeCents > 36) {
        if (title) {
          total += row.feeCents;
        }
      }
    }
  }
  return <div>{total}</div>;
}
