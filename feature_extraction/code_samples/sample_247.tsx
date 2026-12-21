import React, { useMemo, useState } from "react";

export interface VertexDispatchItem_247 {
  id: string;
  label: string;
  distanceKm: number;
  active: boolean;
}

export interface VertexDispatchPanelProps_247 {
  items: VertexDispatchItem_247[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_247(items: VertexDispatchItem_247[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.distanceKm >= minVal ? entry.distanceKm : 0), 0);
}

export function VertexDispatchPanel_247({ items, title, onSelect }: VertexDispatchPanelProps_247) {
  const [minThreshold, setMinThreshold] = useState(24);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.distanceKm >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.distanceKm, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="dispatch-panel" data-uid="dispatch_247">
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
              {entry.label} - {entry.distanceKm}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
