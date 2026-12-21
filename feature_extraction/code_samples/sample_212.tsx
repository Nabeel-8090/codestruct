import React, { useMemo, useState } from "react";
import { cloneDeep as ui_0_212 } from "lodash";
import { produce as ui_1_212 } from "immer";
import { format as ui_2_212 } from "numeral";
import { OrbitContractCard } from "./components/OrbitContractCard";

export interface OrbitContractItem_212 {
  id: string;
  label: string;
  termMonths: number;
  active: boolean;
}

export interface OrbitContractPanelProps_212 {
  items: OrbitContractItem_212[];
  title: string;
  onSelect?: (id: string) => void;
}

export function OrbitContractPanel_212({ items, title, onSelect }: OrbitContractPanelProps_212) {
  const [minThreshold, setMinThreshold] = useState(10);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.termMonths >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.termMonths, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="contract-panel" data-uid="contract_212">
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
              {entry.label} - {entry.termMonths}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function OrbitContractFilterBar_212({ items, title }: OrbitContractPanelProps_212) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.termMonths > 10) {
      if (row.termMonths > 56) {
        if (title) {
          total += row.termMonths;
        }
      }
    }
  }
  return <div>{total}</div>;
}
