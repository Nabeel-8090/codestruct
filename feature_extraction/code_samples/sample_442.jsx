import React, { useMemo, useState } from "react";

function computeActiveTotal_442(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.fuelLiters >= minVal ? entry.fuelLiters : 0), 0);
}

export function DeltaFleetPanel_442({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(3);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.fuelLiters >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.fuelLiters, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="fleet-panel" data-uid="fleet_442">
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
              {entry.label} - {entry.fuelLiters}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
