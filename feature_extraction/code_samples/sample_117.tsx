import React, { useMemo, useState } from "react";

export interface MetroFleetItem_117 {
  id: string;
  label: string;
  fuelLiters: number;
  active: boolean;
}

export interface MetroFleetPanelProps_117 {
  items: MetroFleetItem_117[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_117(items: MetroFleetItem_117[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.fuelLiters >= minVal ? entry.fuelLiters : 0), 0);
}

export function MetroFleetPanel_117({ items, title, onSelect }: MetroFleetPanelProps_117) {
  const [minThreshold, setMinThreshold] = useState(17);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.fuelLiters >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.fuelLiters, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="fleet-panel" data-uid="fleet_117">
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
              {entry.label} - {entry.fuelLiters}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
