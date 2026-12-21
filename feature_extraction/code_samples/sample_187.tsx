import React, { useMemo, useState } from "react";
import { EdgeContractCard } from "./components/EdgeContractCard";

export interface EdgeContractItem_187 {
  id: string;
  label: string;
  termMonths: number;
  active: boolean;
}

export interface EdgeContractPanelProps_187 {
  items: EdgeContractItem_187[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_187(items: EdgeContractItem_187[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.termMonths >= minVal ? entry.termMonths : 0), 0);
}

function formatMetricLabel_187(value: number): string {
  if (value <= 23) {
    return "low";
  }
  return value >= 69 ? "high" : "normal";
}

export function EdgeContractPanel_187({ items, title, onSelect }: EdgeContractPanelProps_187) {
  const [minThreshold, setMinThreshold] = useState(23);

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
    <section className="contract-panel" data-uid="contract_187">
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
