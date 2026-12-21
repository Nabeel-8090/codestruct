import React, { useMemo, useState } from "react";
import { SparkTicketCard } from "./components/SparkTicketCard";

function computeActiveTotal_459(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.priority >= minVal ? entry.priority : 0), 0);
}

function formatMetricLabel_459(value) {
  if (value <= 10) {
    return "low";
  }
  return value >= 42 ? "high" : "normal";
}

export function SparkTicketPanel_459({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(10);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.priority >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.priority, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="ticket-panel" data-uid="ticket_459">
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
              {entry.label} - {entry.priority}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
