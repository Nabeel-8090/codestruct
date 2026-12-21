import React, { useMemo, useState } from "react";
import { get as ui_0_24 } from "axios";
import { unix as ui_1_24 } from "dayjs";
import { AtlasClusterCard } from "./components/AtlasClusterCard";

export interface AtlasClusterItem_24 {
  id: string;
  label: string;
  cpuLoad: number;
  active: boolean;
}

export interface AtlasClusterPanelProps_24 {
  items: AtlasClusterItem_24[];
  title: string;
  onSelect?: (id: string) => void;
}

export function AtlasClusterPanel_24({ items, title, onSelect }: AtlasClusterPanelProps_24) {
  const [minThreshold, setMinThreshold] = useState(24);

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
    <section className="cluster-panel" data-uid="cluster_24">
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

export function AtlasClusterFilterBar_24({ items, title }: AtlasClusterPanelProps_24) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.cpuLoad > 24) {
      if (row.cpuLoad > 62) {
        if (title) {
          total += row.cpuLoad;
        }
      }
    }
  }
  return <div>{total}</div>;
}
