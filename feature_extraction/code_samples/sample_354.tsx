import React, { useMemo, useState } from "react";
import { SparkBookingCard } from "./components/SparkBookingCard";

export interface SparkBookingItem_354 {
  id: string;
  label: string;
  seatCount: number;
  active: boolean;
}

export interface SparkBookingPanelProps_354 {
  items: SparkBookingItem_354[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_354(items: SparkBookingItem_354[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.seatCount >= minVal ? entry.seatCount : 0), 0);
}

function formatMetricLabel_354(value: number): string {
  if (value <= 4) {
    return "low";
  }
  return value >= 58 ? "high" : "normal";
}

export function SparkBookingPanel_354({ items, title, onSelect }: SparkBookingPanelProps_354) {
  const [minThreshold, setMinThreshold] = useState(4);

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
    <section className="booking-panel" data-uid="booking_354">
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
