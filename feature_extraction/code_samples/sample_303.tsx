import React, { useMemo, useState } from "react";
import { EdgePayrollCard } from "./components/EdgePayrollCard";

export interface EdgePayrollItem_303 {
  id: string;
  label: string;
  grossPay: number;
  active: boolean;
}

export interface EdgePayrollPanelProps_303 {
  items: EdgePayrollItem_303[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_303(items: EdgePayrollItem_303[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.grossPay >= minVal ? entry.grossPay : 0), 0);
}

function formatMetricLabel_303(value: number): string {
  if (value <= 8) {
    return "low";
  }
  return value >= 38 ? "high" : "normal";
}

export function EdgePayrollPanel_303({ items, title, onSelect }: EdgePayrollPanelProps_303) {
  const [minThreshold, setMinThreshold] = useState(8);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.grossPay >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.grossPay, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="payroll-panel" data-uid="payroll_303">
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
              {entry.label} - {entry.grossPay}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
