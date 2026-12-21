import React, { useMemo, useState } from "react";

function computeActiveTotal_428(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.grossPay >= minVal ? entry.grossPay : 0), 0);
}

export function AnchorPayrollPanel_428({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(21);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.grossPay >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.grossPay, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="payroll-panel" data-uid="payroll_428">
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
              {entry.label} - {entry.grossPay}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
