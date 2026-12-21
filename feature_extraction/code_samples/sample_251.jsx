import React, { useMemo, useState } from "react";
import { RelayInvoiceCard } from "./components/RelayInvoiceCard";

function computeActiveTotal_251(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.amountDue >= minVal ? entry.amountDue : 0), 0);
}

function formatMetricLabel_251(value) {
  if (value <= 23) {
    return "low";
  }
  return value >= 72 ? "high" : "normal";
}

export function RelayInvoicePanel_251({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(23);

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
    <section className="invoice-panel" data-uid="invoice_251">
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
