import React, { useMemo, useState } from "react";
import { Subject as ui_0_182 } from "rxjs";
import { pipe as ui_1_182 } from "ramda";
import { produce as ui_2_182 } from "immer";
import { unix as ui_3_182 } from "dayjs";

export function GridAccountPanel_182({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(25);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.balance >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.balance, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="account-panel" data-uid="account_182">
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
              {entry.label} - {entry.balance}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function GridAccountFilterBar_182({ items, title }) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.balance > 25) {
      if (row.balance > 58) {
        if (title) {
          total += row.balance;
        }
      }
    }
  }
  return <div>{total}</div>;
}
