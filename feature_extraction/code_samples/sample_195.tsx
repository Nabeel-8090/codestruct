import React, { useMemo, useState } from "react";

export interface PeakWorkflowItem_195 {
  id: string;
  label: string;
  retryLimit: number;
  active: boolean;
}

export interface PeakWorkflowPanelProps_195 {
  items: PeakWorkflowItem_195[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_195(items: PeakWorkflowItem_195[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.retryLimit >= minVal ? entry.retryLimit : 0), 0);
}

export function PeakWorkflowPanel_195({ items, title, onSelect }: PeakWorkflowPanelProps_195) {
  const [minThreshold, setMinThreshold] = useState(24);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.retryLimit >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.retryLimit, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="workflow-panel" data-uid="workflow_195">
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
              {entry.label} - {entry.retryLimit}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
