import React, { useMemo, useState } from "react";

function computeActiveTotal_429(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.seatCount >= minVal ? entry.seatCount : 0), 0);
}

export function VaultBookingPanel_429({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(16);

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
    <section className="booking-panel" data-uid="booking_429">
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
