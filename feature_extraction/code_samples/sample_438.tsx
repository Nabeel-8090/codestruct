import React, { useMemo, useState } from "react";

export interface DeltaSessionItem_438 {
  id: string;
  label: string;
  expiresIn: number;
  active: boolean;
}

export interface DeltaSessionPanelProps_438 {
  items: DeltaSessionItem_438[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_438(items: DeltaSessionItem_438[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.expiresIn >= minVal ? entry.expiresIn : 0), 0);
}

export function DeltaSessionPanel_438({ items, title, onSelect }: DeltaSessionPanelProps_438) {
  const [minThreshold, setMinThreshold] = useState(25);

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
    <section className="session-panel" data-uid="session_438">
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
