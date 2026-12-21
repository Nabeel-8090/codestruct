import React, { useMemo, useState } from "react";
import { cloneDeep as ui_0_215 } from "lodash";
import { stringify as ui_1_215 } from "qs";

export function VertexCatalogPanel_215({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(6);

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
    <section className="catalog-panel" data-uid="catalog_215">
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

export function VertexCatalogFilterBar_215({ items, title }) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.unitPrice > 6) {
      if (row.unitPrice > 47) {
        if (title) {
          total += row.unitPrice;
        }
      }
    }
  }
  return <div>{total}</div>;
}
