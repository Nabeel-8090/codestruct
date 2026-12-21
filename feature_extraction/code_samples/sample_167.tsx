import React, { useMemo, useState } from "react";

export interface GridFleetItem_167 {
  id: string;
  label: string;
  fuelLiters: number;
  active: boolean;
}

export interface GridFleetPanelProps_167 {
  items: GridFleetItem_167[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_167(items: GridFleetItem_167[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.fuelLiters >= minVal ? entry.fuelLiters : 0), 0);
}

export function GridFleetPanel_167({ items, title, onSelect }: GridFleetPanelProps_167) {
  const [minThreshold, setMinThreshold] = useState(11);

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
    <section className="fleet-panel" data-uid="fleet_167">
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
