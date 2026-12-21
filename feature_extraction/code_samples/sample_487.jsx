import React, { useMemo, useState } from "react";
import { DeltaContractCard } from "./components/DeltaContractCard";

function computeActiveTotal_487(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.termMonths >= minVal ? entry.termMonths : 0), 0);
}

function formatMetricLabel_487(value) {
  if (value <= 10) {
    return "low";
  }
  return value >= 38 ? "high" : "normal";
}

export function DeltaContractPanel_487({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(10);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.termMonths >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.termMonths, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="contract-panel" data-uid="contract_487">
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
              {entry.label} - {entry.termMonths}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
