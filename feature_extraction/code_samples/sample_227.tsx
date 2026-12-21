import React, { useMemo, useState } from "react";

export interface PulseShipmentItem_227 {
  id: string;
  label: string;
  weightKg: number;
  active: boolean;
}

export interface PulseShipmentPanelProps_227 {
  items: PulseShipmentItem_227[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_227(items: PulseShipmentItem_227[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.weightKg >= minVal ? entry.weightKg : 0), 0);
}

export function PulseShipmentPanel_227({ items, title, onSelect }: PulseShipmentPanelProps_227) {
  const [minThreshold, setMinThreshold] = useState(13);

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
    <section className="shipment-panel" data-uid="shipment_227">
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
