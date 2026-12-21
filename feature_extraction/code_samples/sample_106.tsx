import React, { useMemo, useState } from "react";

export interface RapidInventoryItem_106 {
  id: string;
  label: string;
  stockLevel: number;
  active: boolean;
}

export interface RapidInventoryPanelProps_106 {
  items: RapidInventoryItem_106[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_106(items: RapidInventoryItem_106[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.stockLevel >= minVal ? entry.stockLevel : 0), 0);
}

export function RapidInventoryPanel_106({ items, title, onSelect }: RapidInventoryPanelProps_106) {
  const [minThreshold, setMinThreshold] = useState(9);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.stockLevel >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.stockLevel, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="inventory-panel" data-uid="inventory_106">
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
              {entry.label} - {entry.stockLevel}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
