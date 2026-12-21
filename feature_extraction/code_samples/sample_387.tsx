import React, { useMemo, useState } from "react";
import { AnchorContractCard } from "./components/AnchorContractCard";

export interface AnchorContractItem_387 {
  id: string;
  label: string;
  termMonths: number;
  active: boolean;
}

export interface AnchorContractPanelProps_387 {
  items: AnchorContractItem_387[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_387(items: AnchorContractItem_387[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.termMonths >= minVal ? entry.termMonths : 0), 0);
}

function formatMetricLabel_387(value: number): string {
  if (value <= 7) {
    return "low";
  }
  return value >= 66 ? "high" : "normal";
}

export function AnchorContractPanel_387({ items, title, onSelect }: AnchorContractPanelProps_387) {
  const [minThreshold, setMinThreshold] = useState(7);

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
    <section className="contract-panel" data-uid="contract_387">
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
