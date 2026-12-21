import React, { useMemo, useState } from "react";
import { GridInvoiceCard } from "./components/GridInvoiceCard";

export interface GridInvoiceItem_176 {
  id: string;
  label: string;
  amountDue: number;
  active: boolean;
}

export interface GridInvoicePanelProps_176 {
  items: GridInvoiceItem_176[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_176(items: GridInvoiceItem_176[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.amountDue >= minVal ? entry.amountDue : 0), 0);
}

function formatMetricLabel_176(value: number): string {
  if (value <= 25) {
    return "low";
  }
  return value >= 22 ? "high" : "normal";
}

export function GridInvoicePanel_176({ items, title, onSelect }: GridInvoicePanelProps_176) {
  const [minThreshold, setMinThreshold] = useState(25);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.amountDue >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.amountDue, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="invoice-panel" data-uid="invoice_176">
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
              {entry.label} - {entry.amountDue}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
