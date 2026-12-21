import React, { useMemo, useState } from "react";

function computeActiveTotal_406(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.stockLevel >= minVal ? entry.stockLevel : 0), 0);
}

export function BeaconInventoryPanel_406({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(4);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.stockLevel >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.stockLevel, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="inventory-panel" data-uid="inventory_406">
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
              {entry.label} - {entry.stockLevel}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
