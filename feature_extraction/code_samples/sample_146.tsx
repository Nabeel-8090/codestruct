import React, { useMemo, useState } from "react";

export interface GridReserveItem_146 {
  id: string;
  label: string;
  yieldBps: number;
  active: boolean;
}

export interface GridReservePanelProps_146 {
  items: GridReserveItem_146[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_146(items: GridReserveItem_146[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.yieldBps >= minVal ? entry.yieldBps : 0), 0);
}

export function GridReservePanel_146({ items, title, onSelect }: GridReservePanelProps_146) {
  const [minThreshold, setMinThreshold] = useState(6);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.yieldBps >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.yieldBps, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="reserve-panel" data-uid="reserve_146">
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
              {entry.label} - {entry.yieldBps}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
