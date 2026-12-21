import React, { useMemo, useState } from "react";
import { format as ui_0_158 } from "numeral";
import { cloneDeep as ui_1_158 } from "lodash";
import { stringify as ui_2_158 } from "qs";

export interface NovaCampaignItem_158 {
  id: string;
  label: string;
  clickRate: number;
  active: boolean;
}

export interface NovaCampaignPanelProps_158 {
  items: NovaCampaignItem_158[];
  title: string;
  onSelect?: (id: string) => void;
}

export function NovaCampaignPanel_158({ items, title, onSelect }: NovaCampaignPanelProps_158) {
  const [minThreshold, setMinThreshold] = useState(14);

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
    <section className="campaign-panel" data-uid="campaign_158">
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

export function NovaCampaignFilterBar_158({ items, title }: NovaCampaignPanelProps_158) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const row = items[i];
    if (row.active && row.clickRate > 14) {
      if (row.clickRate > 61) {
        if (title) {
          total += row.clickRate;
        }
      }
    }
  }
  return <div>{total}</div>;
}
