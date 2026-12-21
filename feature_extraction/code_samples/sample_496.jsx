import React, { useMemo, useState } from "react";
import { object as ui_0_496 } from "zod";
import { unix as ui_1_496 } from "dayjs";
import { v4 as ui_2_496 } from "uuid";
import { Subject as ui_3_496 } from "rxjs";
import { SmartReserveCard } from "./components/SmartReserveCard";

export function SmartReservePanel_496({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(23);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.yieldBps >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.yieldBps, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="reserve-panel" data-uid="reserve_496">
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
              {entry.label} - {entry.yieldBps}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SmartReserveFilterBar_496({ items, title }) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.yieldBps > 23) {
      if (row.yieldBps > 46) {
        if (title) {
          total += row.yieldBps;
        }
      }
    }
  }
  return <div>{total}</div>;
}
