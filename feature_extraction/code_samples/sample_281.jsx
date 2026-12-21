import React, { useMemo, useState } from "react";
import { format as ui_0_281 } from "numeral";
import { object as ui_1_281 } from "zod";
import { v4 as ui_2_281 } from "uuid";

export function OrbitInventoryPanel_281({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(11);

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
    <section className="inventory-panel" data-uid="inventory_281">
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

export function OrbitInventoryFilterBar_281({ items, title }) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.stockLevel > 11) {
      if (row.stockLevel > 21) {
        if (title) {
          total += row.stockLevel;
        }
      }
    }
  }
  return <div>{total}</div>;
}
