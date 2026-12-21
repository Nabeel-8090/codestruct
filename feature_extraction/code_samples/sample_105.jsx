import React, { useMemo, useState } from "react";

function computeActiveTotal_105(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.latencyMs >= minVal ? entry.latencyMs : 0), 0);
}

export function VertexTelemetryPanel_105({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(13);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.latencyMs >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.latencyMs, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="telemetry-panel" data-uid="telemetry_105">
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
              {entry.label} - {entry.latencyMs}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
