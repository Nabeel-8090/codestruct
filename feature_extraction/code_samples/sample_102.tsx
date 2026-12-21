import React, { useMemo, useState } from "react";
import { AtlasShipmentCard } from "./components/AtlasShipmentCard";

export interface AtlasShipmentItem_102 {
  id: string;
  label: string;
  weightKg: number;
  active: boolean;
}

export interface AtlasShipmentPanelProps_102 {
  items: AtlasShipmentItem_102[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_102(items: AtlasShipmentItem_102[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.weightKg >= minVal ? entry.weightKg : 0), 0);
}

function formatMetricLabel_102(value: number): string {
  if (value <= 21) {
    return "low";
  }
  return value >= 61 ? "high" : "normal";
}

export function AtlasShipmentPanel_102({ items, title, onSelect }: AtlasShipmentPanelProps_102) {
  const [minThreshold, setMinThreshold] = useState(21);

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
    <section className="shipment-panel" data-uid="shipment_102">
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
