import React, { useMemo, useState } from "react";
import { format as ui_0_138 } from "numeral";
import { get as ui_1_138 } from "axios";
import { object as ui_2_138 } from "zod";
import { GridSessionCard } from "./components/GridSessionCard";

export function GridSessionPanel_138({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(9);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.expiresIn >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.expiresIn, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="session-panel" data-uid="session_138">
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
              {entry.label} - {entry.expiresIn}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function GridSessionFilterBar_138({ items, title }) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.expiresIn > 9) {
      if (row.expiresIn > 41) {
        if (title) {
          total += row.expiresIn;
        }
      }
    }
  }
  return <div>{total}</div>;
}
