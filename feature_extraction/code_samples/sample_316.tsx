import React, { useMemo, useState } from "react";
import { BeaconAuditCard } from "./components/BeaconAuditCard";

export interface BeaconAuditItem_316 {
  id: string;
  label: string;
  severity: number;
  active: boolean;
}

export interface BeaconAuditPanelProps_316 {
  items: BeaconAuditItem_316[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_316(items: BeaconAuditItem_316[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.severity >= minVal ? entry.severity : 0), 0);
}

function formatMetricLabel_316(value: number): string {
  if (value <= 15) {
    return "low";
  }
  return value >= 21 ? "high" : "normal";
}

export function BeaconAuditPanel_316({ items, title, onSelect }: BeaconAuditPanelProps_316) {
  const [minThreshold, setMinThreshold] = useState(15);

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
    <section className="audit-panel" data-uid="audit_316">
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
