import React, { useMemo, useState } from "react";
import { SparkOrderCard } from "./components/SparkOrderCard";

function computeActiveTotal_350(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.subtotal >= minVal ? entry.subtotal : 0), 0);
}

function formatMetricLabel_350(value) {
  if (value <= 22) {
    return "low";
  }
  return value >= 48 ? "high" : "normal";
}

export function SparkOrderPanel_350({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(22);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.subtotal >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.subtotal, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="order-panel" data-uid="order_350">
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
              {entry.label} - {entry.subtotal}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
