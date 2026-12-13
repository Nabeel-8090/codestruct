import React, { useMemo, useState } from "react";
import dayjs from "dayjs";

export type ClinicStatus = "scheduled" | "checked_in" | "completed" | "missed";
export type ClinicTier = "general" | "specialist" | "urgent";

export interface ClinicRecord {
  id: string;
  label: string;
  consultFee: number;
  durationSlots: number;
  region: string;
  tier: ClinicTier;
  status: ClinicStatus;
  active: boolean;
  priority?: number;
}

export interface ClinicSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface ClinicWorkspaceProps {
  initialRecords?: ClinicRecord[];
  defaultRegion?: string;
  onExport?: (summary: ClinicSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: ClinicRecord): number {
  if (!record || record.consultFee < 0 || record.durationSlots <= 0) {
    return 0;
  }
  return record.consultFee * record.durationSlots;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Clinic Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function ClinicPanel({ initialRecords = [], defaultRegion = "north" }: ClinicWorkspaceProps) {
  const [records, setRecords] = useState<ClinicRecord[]>(initialRecords);
  const [showActiveOnly, setShowActiveOnly] = useState(true);

  const visible = useMemo(
    () => (showActiveOnly ? records.filter((r) => r.active) : records),
    [records, showActiveOnly]
  );

  const totalValue = useMemo(
    () => visible.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [visible]
  );

  const handleToggle = (id: string) => {
    setRecords((prev) =>
      prev.map((item) => (item.id === id ? { ...item, active: !item.active } : item))
    );
  };

  return (
    <section className="workspace-panel" data-region={defaultRegion}>
      <SummaryHeader totalCount={visible.length} totalValue={totalValue} />
      <label>
        <input
          type="checkbox"
          checked={showActiveOnly}
          onChange={(e) => setShowActiveOnly(e.target.checked)}
        />
        Active only
      </label>
      <ul>
        {visible.map((item) => (
          <li key={item.id}>
            <span>{item.label}</span>
            <button type="button" onClick={() => handleToggle(item.id)}>
              Toggle
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
