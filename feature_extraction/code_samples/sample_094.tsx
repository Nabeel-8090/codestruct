import React, { useMemo, useState } from "react";
import { AtlasTenantCard } from "./components/AtlasTenantCard";

export interface AtlasTenantItem_94 {
  id: string;
  label: string;
  usagePct: number;
  active: boolean;
}

export interface AtlasTenantPanelProps_94 {
  items: AtlasTenantItem_94[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_94(items: AtlasTenantItem_94[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.usagePct >= minVal ? entry.usagePct : 0), 0);
}

function formatMetricLabel_94(value: number): string {
  if (value <= 17) {
    return "low";
  }
  return value >= 37 ? "high" : "normal";
}

export function AtlasTenantPanel_94({ items, title, onSelect }: AtlasTenantPanelProps_94) {
  const [minThreshold, setMinThreshold] = useState(17);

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
    <section className="tenant-panel" data-uid="tenant_94">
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
