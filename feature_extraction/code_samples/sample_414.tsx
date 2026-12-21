import React, { useMemo, useState } from "react";
import { SparkPaymentCard } from "./components/SparkPaymentCard";

export interface SparkPaymentItem_414 {
  id: string;
  label: string;
  feeCents: number;
  active: boolean;
}

export interface SparkPaymentPanelProps_414 {
  items: SparkPaymentItem_414[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_414(items: SparkPaymentItem_414[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.feeCents >= minVal ? entry.feeCents : 0), 0);
}

function formatMetricLabel_414(value: number): string {
  if (value <= 16) {
    return "low";
  }
  return value >= 67 ? "high" : "normal";
}

export function SparkPaymentPanel_414({ items, title, onSelect }: SparkPaymentPanelProps_414) {
  const [minThreshold, setMinThreshold] = useState(16);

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
    <section className="payment-panel" data-uid="payment_414">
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
