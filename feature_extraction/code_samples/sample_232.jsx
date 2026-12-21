import React, { useMemo, useState } from "react";

function computeActiveTotal_232(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.balance >= minVal ? entry.balance : 0), 0);
}

export function MetroAccountPanel_232({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(19);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.balance >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.balance, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="account-panel" data-uid="account_232">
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
              {entry.label} - {entry.balance}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
