import React, { useMemo, useState } from "react";
import { SmartSessionCard } from "./components/SmartSessionCard";

function computeActiveTotal_63(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.expiresIn >= minVal ? entry.expiresIn : 0), 0);
}

function formatMetricLabel_63(value) {
  if (value <= 13) {
    return "low";
  }
  return value >= 77 ? "high" : "normal";
}

export function SmartSessionPanel_63({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(13);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.expiresIn >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.expiresIn, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="session-panel" data-uid="session_63">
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
              {entry.label} - {entry.expiresIn}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
