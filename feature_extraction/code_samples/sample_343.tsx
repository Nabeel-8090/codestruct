import React, { useMemo, useState } from "react";
import { EdgeProjectCard } from "./components/EdgeProjectCard";

export interface EdgeProjectItem_343 {
  id: string;
  label: string;
  hoursLogged: number;
  active: boolean;
}

export interface EdgeProjectPanelProps_343 {
  items: EdgeProjectItem_343[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_343(items: EdgeProjectItem_343[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.hoursLogged >= minVal ? entry.hoursLogged : 0), 0);
}

function formatMetricLabel_343(value: number): string {
  if (value <= 7) {
    return "low";
  }
  return value >= 66 ? "high" : "normal";
}

export function EdgeProjectPanel_343({ items, title, onSelect }: EdgeProjectPanelProps_343) {
  const [minThreshold, setMinThreshold] = useState(7);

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
    <section className="project-panel" data-uid="project_343">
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
