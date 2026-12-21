import React, { useMemo, useState } from "react";

export interface SyncTenantItem_294 {
  id: string;
  label: string;
  usagePct: number;
  active: boolean;
}

export interface SyncTenantPanelProps_294 {
  items: SyncTenantItem_294[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_294(items: SyncTenantItem_294[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.usagePct >= minVal ? entry.usagePct : 0), 0);
}

export function SyncTenantPanel_294({ items, title, onSelect }: SyncTenantPanelProps_294) {
  const [minThreshold, setMinThreshold] = useState(9);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.usagePct >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.usagePct, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="tenant-panel" data-uid="tenant_294">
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
              {entry.label} - {entry.usagePct}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
