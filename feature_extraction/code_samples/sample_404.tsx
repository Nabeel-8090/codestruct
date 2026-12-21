import React, { useMemo, useState } from "react";

export interface DeltaBookingItem_404 {
  id: string;
  label: string;
  seatCount: number;
  active: boolean;
}

export interface DeltaBookingPanelProps_404 {
  items: DeltaBookingItem_404[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_404(items: DeltaBookingItem_404[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.seatCount >= minVal ? entry.seatCount : 0), 0);
}

export function DeltaBookingPanel_404({ items, title, onSelect }: DeltaBookingPanelProps_404) {
  const [minThreshold, setMinThreshold] = useState(22);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.seatCount >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.seatCount, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="booking-panel" data-uid="booking_404">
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
              {entry.label} - {entry.seatCount}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
