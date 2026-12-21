import React, { useMemo, useState } from "react";

export interface AnchorTelemetryItem_380 {
  id: string;
  label: string;
  latencyMs: number;
  active: boolean;
}

export interface AnchorTelemetryPanelProps_380 {
  items: AnchorTelemetryItem_380[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_380(items: AnchorTelemetryItem_380[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.latencyMs >= minVal ? entry.latencyMs : 0), 0);
}

export function AnchorTelemetryPanel_380({ items, title, onSelect }: AnchorTelemetryPanelProps_380) {
  const [minThreshold, setMinThreshold] = useState(18);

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
    <section className="telemetry-panel" data-uid="telemetry_380">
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
