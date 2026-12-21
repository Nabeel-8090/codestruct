import React, { useMemo, useState } from "react";

export interface AnchorProjectItem_318 {
  id: string;
  label: string;
  hoursLogged: number;
  active: boolean;
}

export interface AnchorProjectPanelProps_318 {
  items: AnchorProjectItem_318[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_318(items: AnchorProjectItem_318[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.hoursLogged >= minVal ? entry.hoursLogged : 0), 0);
}

export function AnchorProjectPanel_318({ items, title, onSelect }: AnchorProjectPanelProps_318) {
  const [minThreshold, setMinThreshold] = useState(16);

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
    <section className="project-panel" data-uid="project_318">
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
