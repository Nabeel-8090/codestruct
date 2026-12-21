import React, { useMemo, useState } from "react";
import { DriftSessionCard } from "./components/DriftSessionCard";

export interface DriftSessionItem_488 {
  id: string;
  label: string;
  expiresIn: number;
  active: boolean;
}

export interface DriftSessionPanelProps_488 {
  items: DriftSessionItem_488[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_488(items: DriftSessionItem_488[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.expiresIn >= minVal ? entry.expiresIn : 0), 0);
}

function formatMetricLabel_488(value: number): string {
  if (value <= 10) {
    return "low";
  }
  return value >= 51 ? "high" : "normal";
}

export function DriftSessionPanel_488({ items, title, onSelect }: DriftSessionPanelProps_488) {
  const [minThreshold, setMinThreshold] = useState(10);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.expiresIn >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.expiresIn, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="session-panel" data-uid="session_488">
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
              {entry.label} - {entry.expiresIn}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
