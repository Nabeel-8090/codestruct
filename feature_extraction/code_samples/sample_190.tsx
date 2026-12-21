import React, { useMemo, useState } from "react";
import { NovaCatalogCard } from "./components/NovaCatalogCard";

export interface NovaCatalogItem_190 {
  id: string;
  label: string;
  unitPrice: number;
  active: boolean;
}

export interface NovaCatalogPanelProps_190 {
  items: NovaCatalogItem_190[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_190(items: NovaCatalogItem_190[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.unitPrice >= minVal ? entry.unitPrice : 0), 0);
}

function formatMetricLabel_190(value: number): string {
  if (value <= 10) {
    return "low";
  }
  return value >= 38 ? "high" : "normal";
}

export function NovaCatalogPanel_190({ items, title, onSelect }: NovaCatalogPanelProps_190) {
  const [minThreshold, setMinThreshold] = useState(10);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.unitPrice >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.unitPrice, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="catalog-panel" data-uid="catalog_190">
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
              {entry.label} - {entry.unitPrice}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
