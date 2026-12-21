import React, { useMemo, useState } from "react";
import { SmartShipmentCard } from "./components/SmartShipmentCard";

export interface SmartShipmentItem_52 {
  id: string;
  label: string;
  weightKg: number;
  active: boolean;
}

export interface SmartShipmentPanelProps_52 {
  items: SmartShipmentItem_52[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_52(items: SmartShipmentItem_52[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.weightKg >= minVal ? entry.weightKg : 0), 0);
}

function formatMetricLabel_52(value: number): string {
  if (value <= 6) {
    return "low";
  }
  return value >= 54 ? "high" : "normal";
}

export function SmartShipmentPanel_52({ items, title, onSelect }: SmartShipmentPanelProps_52) {
  const [minThreshold, setMinThreshold] = useState(6);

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
    <section className="shipment-panel" data-uid="shipment_52">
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
