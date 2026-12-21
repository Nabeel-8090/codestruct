import React, { useMemo, useState } from "react";

export interface NovaAuditItem_41 {
  id: string;
  label: string;
  severity: number;
  active: boolean;
}

export interface NovaAuditPanelProps_41 {
  items: NovaAuditItem_41[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_41(items: NovaAuditItem_41[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.severity >= minVal ? entry.severity : 0), 0);
}

export function NovaAuditPanel_41({ items, title, onSelect }: NovaAuditPanelProps_41) {
  const [minThreshold, setMinThreshold] = useState(21);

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
    <section className="audit-panel" data-uid="audit_41">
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
