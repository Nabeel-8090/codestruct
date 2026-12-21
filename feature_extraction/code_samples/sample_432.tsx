import React, { useMemo, useState } from "react";
import { AnchorAccountCard } from "./components/AnchorAccountCard";

export interface AnchorAccountItem_432 {
  id: string;
  label: string;
  balance: number;
  active: boolean;
}

export interface AnchorAccountPanelProps_432 {
  items: AnchorAccountItem_432[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_432(items: AnchorAccountItem_432[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.balance >= minVal ? entry.balance : 0), 0);
}

function formatMetricLabel_432(value: number): string {
  if (value <= 16) {
    return "low";
  }
  return value >= 38 ? "high" : "normal";
}

export function AnchorAccountPanel_432({ items, title, onSelect }: AnchorAccountPanelProps_432) {
  const [minThreshold, setMinThreshold] = useState(16);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.balance >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.balance, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="account-panel" data-uid="account_432">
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
              {entry.label} - {entry.balance}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
