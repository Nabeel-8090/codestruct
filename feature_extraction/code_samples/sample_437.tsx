import React, { useMemo, useState } from "react";
import { SparkContractCard } from "./components/SparkContractCard";

export interface SparkContractItem_437 {
  id: string;
  label: string;
  termMonths: number;
  active: boolean;
}

export interface SparkContractPanelProps_437 {
  items: SparkContractItem_437[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_437(items: SparkContractItem_437[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.termMonths >= minVal ? entry.termMonths : 0), 0);
}

function formatMetricLabel_437(value: number): string {
  if (value <= 9) {
    return "low";
  }
  return value >= 61 ? "high" : "normal";
}

export function SparkContractPanel_437({ items, title, onSelect }: SparkContractPanelProps_437) {
  const [minThreshold, setMinThreshold] = useState(9);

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
    <section className="contract-panel" data-uid="contract_437">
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
