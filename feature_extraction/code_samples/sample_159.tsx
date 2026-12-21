import React, { useMemo, useState } from "react";
import { AtlasTicketCard } from "./components/AtlasTicketCard";

export interface AtlasTicketItem_159 {
  id: string;
  label: string;
  priority: number;
  active: boolean;
}

export interface AtlasTicketPanelProps_159 {
  items: AtlasTicketItem_159[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_159(items: AtlasTicketItem_159[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.priority >= minVal ? entry.priority : 0), 0);
}

function formatMetricLabel_159(value: number): string {
  if (value <= 18) {
    return "low";
  }
  return value >= 26 ? "high" : "normal";
}

export function AtlasTicketPanel_159({ items, title, onSelect }: AtlasTicketPanelProps_159) {
  const [minThreshold, setMinThreshold] = useState(18);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.priority >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.priority, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="ticket-panel" data-uid="ticket_159">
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
              {entry.label} - {entry.priority}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
