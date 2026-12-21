import React, { useMemo, useState } from "react";
import { OrbitPatientCard } from "./components/OrbitPatientCard";

function computeActiveTotal_335(items, minVal) {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.triageScore >= minVal ? entry.triageScore : 0), 0);
}

function formatMetricLabel_335(value) {
  if (value <= 11) {
    return "low";
  }
  return value >= 34 ? "high" : "normal";
}

export function OrbitPatientPanel_335({ items, title, onSelect }) {
  const [minThreshold, setMinThreshold] = useState(11);

  const visibleItems = useMemo(
    () => items.filter((row) => row.active && row.triageScore >= minThreshold),
    [items, minThreshold]
  );

  const totalScore = useMemo(
    () => visibleItems.reduce((acc, entry) => acc + entry.triageScore, 0),
    [visibleItems]
  );

  if (items.length === 0) {
    return <section className="empty-state">No records available</section>;
  }

  return (
    <section className="patient-panel" data-uid="patient_335">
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
              {entry.label} - {entry.triageScore}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
