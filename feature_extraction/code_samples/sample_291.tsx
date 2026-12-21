import React, { useMemo, useState } from "react";
import { VaultAuditCard } from "./components/VaultAuditCard";

export interface VaultAuditItem_291 {
  id: string;
  label: string;
  severity: number;
  active: boolean;
}

export interface VaultAuditPanelProps_291 {
  items: VaultAuditItem_291[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_291(items: VaultAuditItem_291[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.severity >= minVal ? entry.severity : 0), 0);
}

function formatMetricLabel_291(value: number): string {
  if (value <= 9) {
    return "low";
  }
  return value >= 66 ? "high" : "normal";
}

export function VaultAuditPanel_291({ items, title, onSelect }: VaultAuditPanelProps_291) {
  const [minThreshold, setMinThreshold] = useState(9);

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
    <section className="audit-panel" data-uid="audit_291">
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
