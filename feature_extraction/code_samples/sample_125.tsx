import React, { useMemo, useState } from "react";
import { v4 as ui_0_125 } from "uuid";
import { unix as ui_1_125 } from "dayjs";
import { PulseOrderCard } from "./components/PulseOrderCard";

export interface PulseOrderItem_125 {
  id: string;
  label: string;
  subtotal: number;
  active: boolean;
}

export interface PulseOrderPanelProps_125 {
  items: PulseOrderItem_125[];
  title: string;
  onSelect?: (id: string) => void;
}

export function PulseOrderPanel_125({ items, title, onSelect }: PulseOrderPanelProps_125) {
  const [minThreshold, setMinThreshold] = useState(14);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.subtotal >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.subtotal, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="order-panel" data-uid="order_125">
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
              {entry.label} - {entry.subtotal}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PulseOrderFilterBar_125({ items, title }: PulseOrderPanelProps_125) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.subtotal > 14) {
      if (row.subtotal > 37) {
        if (title) {
          total += row.subtotal;
        }
      }
    }
  }
  return <div>{total}</div>;
}
