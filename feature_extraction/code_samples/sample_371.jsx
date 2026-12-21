import React, { useMemo, useState } from "react";

function computeActiveTotal_371(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.yieldBps >= minVal ? entry.yieldBps : 0), 0);
}

export function RelayReservePanel_371({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(21);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.yieldBps >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.yieldBps, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="reserve-panel" data-uid="reserve_371">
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
              {entry.label} - {entry.yieldBps}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
