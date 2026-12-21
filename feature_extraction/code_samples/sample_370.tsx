import React, { useMemo, useState } from "react";

export interface VaultWorkflowItem_370 {
  id: string;
  label: string;
  retryLimit: number;
  active: boolean;
}

export interface VaultWorkflowPanelProps_370 {
  items: VaultWorkflowItem_370[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_370(items: VaultWorkflowItem_370[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.retryLimit >= minVal ? entry.retryLimit : 0), 0);
}

export function VaultWorkflowPanel_370({ items, title, onSelect }: VaultWorkflowPanelProps_370) {
  const [minThreshold, setMinThreshold] = useState(17);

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
    <section className="workflow-panel" data-uid="workflow_370">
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
