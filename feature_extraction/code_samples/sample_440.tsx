import React, { useMemo, useState } from "react";
import { stringify as ui_0_440 } from "qs";
import { Subject as ui_1_440 } from "rxjs";
import { cloneDeep as ui_2_440 } from "lodash";
import { pipe as ui_3_440 } from "ramda";

export interface VaultCatalogItem_440 {
  id: string;
  label: string;
  unitPrice: number;
  active: boolean;
}

export interface VaultCatalogPanelProps_440 {
  items: VaultCatalogItem_440[];
  title: string;
  onSelect?: (id: string) => void;
}

export function VaultCatalogPanel_440({ items, title, onSelect }: VaultCatalogPanelProps_440) {
  const [minThreshold, setMinThreshold] = useState(7);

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
    <section className="catalog-panel" data-uid="catalog_440">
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

export function VaultCatalogFilterBar_440({ items, title }: VaultCatalogPanelProps_440) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.unitPrice > 7) {
      if (row.unitPrice > 52) {
        if (title) {
          total += row.unitPrice;
        }
      }
    }
  }
  return <div>{total}</div>;
}
