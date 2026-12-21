import React, { useMemo, useState } from "react";

function computeActiveTotal_243(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.hoursLogged >= minVal ? entry.hoursLogged : 0), 0);
}

export function PulseProjectPanel_243({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(8);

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
    <section className="project-panel" data-uid="project_243">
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
