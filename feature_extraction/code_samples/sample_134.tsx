import React, { useMemo, useState } from "react";
import { PulseTicketCard } from "./components/PulseTicketCard";

export interface PulseTicketItem_134 {
  id: string;
  label: string;
  priority: number;
  active: boolean;
}

export interface PulseTicketPanelProps_134 {
  items: PulseTicketItem_134[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_134(items: PulseTicketItem_134[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.priority >= minVal ? entry.priority : 0), 0);
}

function formatMetricLabel_134(value: number): string {
  if (value <= 21) {
    return "low";
  }
  return value >= 77 ? "high" : "normal";
}

export function PulseTicketPanel_134({ items, title, onSelect }: PulseTicketPanelProps_134) {
  const [minThreshold, setMinThreshold] = useState(21);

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
    <section className="ticket-panel" data-uid="ticket_134">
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
