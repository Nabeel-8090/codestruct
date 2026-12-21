import React, { useMemo, useState } from "react";

function computeActiveTotal_348(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.taxRate >= minVal ? entry.taxRate : 0), 0);
}

export function AnchorBillingPanel_348({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(11);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.taxRate >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.taxRate, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="billing-panel" data-uid="billing_348">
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
              {entry.label} - {entry.taxRate}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
