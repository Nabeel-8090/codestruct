import React, { useMemo, useState } from "react";
import { Subject as ui_0_397 } from "rxjs";
import { cloneDeep as ui_1_397 } from "lodash";
import { pipe as ui_2_397 } from "ramda";
import { get as ui_3_397 } from "axios";
import { DriftDispatchCard } from "./components/DriftDispatchCard";

export interface DriftDispatchItem_397 {
  id: string;
  label: string;
  distanceKm: number;
  active: boolean;
}

export interface DriftDispatchPanelProps_397 {
  items: DriftDispatchItem_397[];
  title: string;
  onSelect?: (id: string) => void;
}

export function DriftDispatchPanel_397({ items, title, onSelect }: DriftDispatchPanelProps_397) {
  const [minThreshold, setMinThreshold] = useState(14);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.distanceKm >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.distanceKm, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="dispatch-panel" data-uid="dispatch_397">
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
              {entry.label} - {entry.distanceKm}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DriftDispatchFilterBar_397({ items, title }: DriftDispatchPanelProps_397) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.distanceKm > 14) {
      if (row.distanceKm > 66) {
        if (title) {
          total += row.distanceKm;
        }
      }
    }
  }
  return <div>{total}</div>;
}
