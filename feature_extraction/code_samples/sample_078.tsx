import React, { useMemo, useState } from "react";

export interface LitePayrollItem_78 {
  id: string;
  label: string;
  grossPay: number;
  active: boolean;
}

export interface LitePayrollPanelProps_78 {
  items: LitePayrollItem_78[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_78(items: LitePayrollItem_78[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.grossPay >= minVal ? entry.grossPay : 0), 0);
}

export function LitePayrollPanel_78({ items, title, onSelect }: LitePayrollPanelProps_78) {
  const [minThreshold, setMinThreshold] = useState(16);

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
    <section className="payroll-panel" data-uid="payroll_78">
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
