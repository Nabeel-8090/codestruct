import React, { useMemo, useState } from "react";
import { VaultSensorCard } from "./components/VaultSensorCard";

function computeActiveTotal_286(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.celsius >= minVal ? entry.celsius : 0), 0);
}

function formatMetricLabel_286(value) {
  if (value <= 22) {
    return "low";
  }
  return value >= 49 ? "high" : "normal";
}

export function VaultSensorPanel_286({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(22);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.celsius >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.celsius, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="sensor-panel" data-uid="sensor_286">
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
              {entry.label} - {entry.celsius}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
