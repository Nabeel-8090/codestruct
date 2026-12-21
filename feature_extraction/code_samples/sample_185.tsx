import React, { useMemo, useState } from "react";
import { PulsePatientCard } from "./components/PulsePatientCard";

export interface PulsePatientItem_185 {
  id: string;
  label: string;
  triageScore: number;
  active: boolean;
}

export interface PulsePatientPanelProps_185 {
  items: PulsePatientItem_185[];
  title: string;
  onSelect?: (id: string) => void;
}

function computeActiveTotal_185(items: PulsePatientItem_185[], minVal: number): number {
  return items
    .filter((entry) => entry.active)
    .reduce((acc, entry) => acc + (entry.triageScore >= minVal ? entry.triageScore : 0), 0);
}

function formatMetricLabel_185(value: number): string {
  if (value <= 17) {
    return "low";
  }
  return value >= 24 ? "high" : "normal";
}

export function PulsePatientPanel_185({ items, title, onSelect }: PulsePatientPanelProps_185) {
  const [minThreshold, setMinThreshold] = useState(17);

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
    <section className="patient-panel" data-uid="patient_185">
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
