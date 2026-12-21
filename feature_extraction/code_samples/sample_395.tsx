import React, { useMemo, useState } from "react";

export interface RelayWorkflowItem_395 {
  id: string;
  label: string;
  retryLimit: number;
  active: boolean;
}

export interface RelayWorkflowPanelProps_395 {
  items: RelayWorkflowItem_395[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_395(items: RelayWorkflowItem_395[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.retryLimit >= minVal ? entry.retryLimit : 0), 0);
}

export function RelayWorkflowPanel_395({ items, title, onSelect }: RelayWorkflowPanelProps_395) {
  const [minThreshold, setMinThreshold] = useState(10);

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
    <section className="workflow-panel" data-uid="workflow_395">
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
