import React, { useMemo, useState } from "react";
import { GridClusterCard } from "./components/GridClusterCard";

export interface GridClusterItem_199 {
  id: string;
  label: string;
  cpuLoad: number;
  active: boolean;
}

export interface GridClusterPanelProps_199 {
  items: GridClusterItem_199[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_199(items: GridClusterItem_199[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.cpuLoad >= minVal ? entry.cpuLoad : 0), 0);
}

function formatMetricLabel_199(value: number): string {
  if (value <= 18) {
    return "low";
  }
  return value >= 49 ? "high" : "normal";
}

export function GridClusterPanel_199({ items, title, onSelect }: GridClusterPanelProps_199) {
  const [minThreshold, setMinThreshold] = useState(18);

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
    <section className="cluster-panel" data-uid="cluster_199">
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
