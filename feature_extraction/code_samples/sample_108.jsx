import React, { useMemo, useState } from "react";
import { Subject as ui_0_108 } from "rxjs";
import { get as ui_1_108 } from "axios";
import { cloneDeep as ui_2_108 } from "lodash";
import { v4 as ui_3_108 } from "uuid";

export function AtlasCampaignPanel_108({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(23);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.clickRate >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.clickRate, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="campaign-panel" data-uid="campaign_108">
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
              {entry.label} - {entry.clickRate}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AtlasCampaignFilterBar_108({ items, title }) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.clickRate > 23) {
      if (row.clickRate > 38) {
        if (title) {
          total += row.clickRate;
        }
      }
    }
  }
  return <div>{total}</div>;
}
