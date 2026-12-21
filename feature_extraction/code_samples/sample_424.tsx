import React, { useMemo, useState } from "react";

export interface EchoClusterItem_424 {
  id: string;
  label: string;
  cpuLoad: number;
  active: boolean;
}

export interface EchoClusterPanelProps_424 {
  items: EchoClusterItem_424[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_424(items: EchoClusterItem_424[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.cpuLoad >= minVal ? entry.cpuLoad : 0), 0);
}

export function EchoClusterPanel_424({ items, title, onSelect }: EchoClusterPanelProps_424) {
  const [minThreshold, setMinThreshold] = useState(6);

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
    <section className="cluster-panel" data-uid="cluster_424">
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
