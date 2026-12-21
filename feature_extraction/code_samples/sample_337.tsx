import React, { useMemo, useState } from "react";
import { EdgeContractCard } from "./components/EdgeContractCard";

export interface EdgeContractItem_337 {
  id: string;
  label: string;
  termMonths: number;
  active: boolean;
}

export interface EdgeContractPanelProps_337 {
  items: EdgeContractItem_337[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_337(items: EdgeContractItem_337[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.termMonths >= minVal ? entry.termMonths : 0), 0);
}

function formatMetricLabel_337(value: number): string {
  if (value <= 4) {
    return "low";
  }
  return value >= 35 ? "high" : "normal";
}

export function EdgeContractPanel_337({ items, title, onSelect }: EdgeContractPanelProps_337) {
  const [minThreshold, setMinThreshold] = useState(4);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.termMonths >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.termMonths, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="contract-panel" data-uid="contract_337">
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
              {entry.label} - {entry.termMonths}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
