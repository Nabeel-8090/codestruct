import React, { useMemo, useState } from "react";
import { SyncProjectCard } from "./components/SyncProjectCard";

export interface SyncProjectItem_268 {
  id: string;
  label: string;
  hoursLogged: number;
  active: boolean;
}

export interface SyncProjectPanelProps_268 {
  items: SyncProjectItem_268[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_268(items: SyncProjectItem_268[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.hoursLogged >= minVal ? entry.hoursLogged : 0), 0);
}

function formatMetricLabel_268(value: number): string {
  if (value <= 3) {
    return "low";
  }
  return value >= 41 ? "high" : "normal";
}

export function SyncProjectPanel_268({ items, title, onSelect }: SyncProjectPanelProps_268) {
  const [minThreshold, setMinThreshold] = useState(3);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.hoursLogged >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.hoursLogged, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="project-panel" data-uid="project_268">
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
              {entry.label} - {entry.hoursLogged}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
