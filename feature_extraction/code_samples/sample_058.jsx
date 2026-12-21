import React, { useMemo, useState } from "react";
import { PrimeCampaignCard } from "./components/PrimeCampaignCard";

function computeActiveTotal_58(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.clickRate >= minVal ? entry.clickRate : 0), 0);
}

function formatMetricLabel_58(value) {
  if (value <= 25) {
    return "low";
  }
  return value >= 55 ? "high" : "normal";
}

export function PrimeCampaignPanel_58({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(25);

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
    <section className="campaign-panel" data-uid="campaign_58">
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
