import React, { useMemo, useState } from "react";
import { SyncBookingCard } from "./components/SyncBookingCard";

export interface SyncBookingItem_279 {
  id: string;
  label: string;
  seatCount: number;
  active: boolean;
}

export interface SyncBookingPanelProps_279 {
  items: SyncBookingItem_279[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_279(items: SyncBookingItem_279[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.seatCount >= minVal ? entry.seatCount : 0), 0);
}

function formatMetricLabel_279(value: number): string {
  if (value <= 5) {
    return "low";
  }
  return value >= 68 ? "high" : "normal";
}

export function SyncBookingPanel_279({ items, title, onSelect }: SyncBookingPanelProps_279) {
  const [minThreshold, setMinThreshold] = useState(5);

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
    <section className="booking-panel" data-uid="booking_279">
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
