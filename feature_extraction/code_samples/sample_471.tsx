import React, { useMemo, useState } from "react";
import { unix as ui_0_471 } from "dayjs";
import { cloneDeep as ui_1_471 } from "lodash";
import { produce as ui_2_471 } from "immer";
import { object as ui_3_471 } from "zod";

export interface AnchorReserveItem_471 {
  id: string;
  label: string;
  yieldBps: number;
  active: boolean;
}

export interface AnchorReservePanelProps_471 {
  items: AnchorReserveItem_471[];
  title: string;
  onSelect?: (id: string) => void;
}

export function AnchorReservePanel_471({ items, title, onSelect }: AnchorReservePanelProps_471) {
  const [minThreshold, setMinThreshold] = useState(8);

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
    <section className="reserve-panel" data-uid="reserve_471">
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

export function AnchorReserveFilterBar_471({ items, title }: AnchorReservePanelProps_471) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.yieldBps > 8) {
      if (row.yieldBps > 28) {
        if (title) {
          total += row.yieldBps;
        }
      }
    }
  }
  return <div>{total}</div>;
}
