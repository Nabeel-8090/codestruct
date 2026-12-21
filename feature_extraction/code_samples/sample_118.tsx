import React, { useMemo, useState } from "react";
import { stringify as ui_0_118 } from "qs";
import { format as ui_1_118 } from "numeral";
import { Subject as ui_2_118 } from "rxjs";
import { MetroProjectCard } from "./components/MetroProjectCard";

export interface MetroProjectItem_118 {
  id: string;
  label: string;
  hoursLogged: number;
  active: boolean;
}

export interface MetroProjectPanelProps_118 {
  items: MetroProjectItem_118[];
  title: string;
  onSelect?: (id: string) => void;
}

export function MetroProjectPanel_118({ items, title, onSelect }: MetroProjectPanelProps_118) {
  const [minThreshold, setMinThreshold] = useState(3);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.hoursLogged >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.hoursLogged, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="project-panel" data-uid="project_118">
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
              {entry.label} - {entry.hoursLogged}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MetroProjectFilterBar_118({ items, title }: MetroProjectPanelProps_118) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.hoursLogged > 3) {
      if (row.hoursLogged > 46) {
        if (title) {
          total += row.hoursLogged;
        }
      }
    }
  }
  return <div>{total}</div>;
}
