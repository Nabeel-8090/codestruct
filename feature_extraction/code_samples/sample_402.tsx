import React, { useMemo, useState } from "react";

export interface DeltaShipmentItem_402 {
  id: string;
  label: string;
  weightKg: number;
  active: boolean;
}

export interface DeltaShipmentPanelProps_402 {
  items: DeltaShipmentItem_402[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_402(items: DeltaShipmentItem_402[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.weightKg >= minVal ? entry.weightKg : 0), 0);
}

export function DeltaShipmentPanel_402({ items, title, onSelect }: DeltaShipmentPanelProps_402) {
  const [minThreshold, setMinThreshold] = useState(22);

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
    <section className="shipment-panel" data-uid="shipment_402">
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
