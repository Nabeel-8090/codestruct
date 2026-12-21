import React, { useMemo, useState } from "react";
import { SparkAuditCard } from "./components/SparkAuditCard";

function computeActiveTotal_391(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.severity >= minVal ? entry.severity : 0), 0);
}

function formatMetricLabel_391(value) {
  if (value <= 6) {
    return "low";
  }
  return value >= 78 ? "high" : "normal";
}

export function SparkAuditPanel_391({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(6);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.severity >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.severity, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="audit-panel" data-uid="audit_391">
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
              {entry.label} - {entry.severity}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
