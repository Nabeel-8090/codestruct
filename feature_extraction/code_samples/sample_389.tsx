import React, { useMemo, useState } from "react";

export interface SparkPaymentItem_389 {
  id: string;
  label: string;
  feeCents: number;
  active: boolean;
}

export interface SparkPaymentPanelProps_389 {
  items: SparkPaymentItem_389[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_389(items: SparkPaymentItem_389[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.feeCents >= minVal ? entry.feeCents : 0), 0);
}

export function SparkPaymentPanel_389({ items, title, onSelect }: SparkPaymentPanelProps_389) {
  const [minThreshold, setMinThreshold] = useState(3);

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
    <section className="payment-panel" data-uid="payment_389">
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
