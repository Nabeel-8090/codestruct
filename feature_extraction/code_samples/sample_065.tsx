import React, { useMemo, useState } from "react";

export interface VertexCatalogItem_65 {
  id: string;
  label: string;
  unitPrice: number;
  active: boolean;
}

export interface VertexCatalogPanelProps_65 {
  items: VertexCatalogItem_65[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_65(items: VertexCatalogItem_65[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.unitPrice >= minVal ? entry.unitPrice : 0), 0);
}

export function VertexCatalogPanel_65({ items, title, onSelect }: VertexCatalogPanelProps_65) {
  const [minThreshold, setMinThreshold] = useState(19);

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
    <section className="catalog-panel" data-uid="catalog_65">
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
