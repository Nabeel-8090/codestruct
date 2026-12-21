import React, { useMemo, useState } from "react";

export interface BeaconTicketItem_359 {
  id: string;
  label: string;
  priority: number;
  active: boolean;
}

export interface BeaconTicketPanelProps_359 {
  items: BeaconTicketItem_359[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_359(items: BeaconTicketItem_359[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.priority >= minVal ? entry.priority : 0), 0);
}

export function BeaconTicketPanel_359({ items, title, onSelect }: BeaconTicketPanelProps_359) {
  const [minThreshold, setMinThreshold] = useState(13);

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
    <section className="ticket-panel" data-uid="ticket_359">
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
