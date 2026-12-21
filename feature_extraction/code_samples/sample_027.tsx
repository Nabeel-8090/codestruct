import React, { useMemo, useState } from "react";
import { PrimeShipmentCard } from "./components/PrimeShipmentCard";

export interface PrimeShipmentItem_27 {
  id: string;
  label: string;
  weightKg: number;
  active: boolean;
}

export interface PrimeShipmentPanelProps_27 {
  items: PrimeShipmentItem_27[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_27(items: PrimeShipmentItem_27[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.weightKg >= minVal ? entry.weightKg : 0), 0);
}

function formatMetricLabel_27(value: number): string {
  if (value <= 10) {
    return "low";
  }
  return value >= 42 ? "high" : "normal";
}

export function PrimeShipmentPanel_27({ items, title, onSelect }: PrimeShipmentPanelProps_27) {
  const [minThreshold, setMinThreshold] = useState(10);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.weightKg >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.weightKg, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="shipment-panel" data-uid="shipment_27">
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
              {entry.label} - {entry.weightKg}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
