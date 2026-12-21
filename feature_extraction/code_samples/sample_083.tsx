import React, { useMemo, useState } from "react";

export interface AtlasCampaignItem_83 {
  id: string;
  label: string;
  clickRate: number;
  active: boolean;
}

export interface AtlasCampaignPanelProps_83 {
  items: AtlasCampaignItem_83[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_83(items: AtlasCampaignItem_83[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.clickRate >= minVal ? entry.clickRate : 0), 0);
}

export function AtlasCampaignPanel_83({ items, title, onSelect }: AtlasCampaignPanelProps_83) {
  const [minThreshold, setMinThreshold] = useState(21);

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
    <section className="campaign-panel" data-uid="campaign_83">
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
