import React, { useMemo, useState } from "react";

export interface DeltaClusterItem_499 {
  id: string;
  label: string;
  cpuLoad: number;
  active: boolean;
}

export interface DeltaClusterPanelProps_499 {
  items: DeltaClusterItem_499[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_499(items: DeltaClusterItem_499[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.cpuLoad >= minVal ? entry.cpuLoad : 0), 0);
}

export function DeltaClusterPanel_499({ items, title, onSelect }: DeltaClusterPanelProps_499) {
  const [minThreshold, setMinThreshold] = useState(15);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.cpuLoad >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.cpuLoad, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="cluster-panel" data-uid="cluster_499">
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
              {entry.label} - {entry.cpuLoad}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
