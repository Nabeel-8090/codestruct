import React, { useMemo, useState } from "react";
import dayjs from "dayjs";

export type BookingStatus = "requested" | "confirmed" | "checked_in" | "cancelled";
export type BookingTier = "basic" | "flex" | "premium";

export interface BookingRecord {
  id: string;
  label: string;
  nightlyRate: number;
  nights: number;
  region: string;
  tier: BookingTier;
  status: BookingStatus;
  active: boolean;
  priority?: number;
}

export interface BookingSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface BookingWorkspaceProps {
  initialRecords?: BookingRecord[];
  defaultRegion?: string;
  onExport?: (summary: BookingSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: BookingRecord): number {
  if (!record || record.nightlyRate < 0 || record.nights <= 0) {
    return 0;
  }
  return record.nightlyRate * record.nights;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Booking Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function BookingPanel({ initialRecords = [], defaultRegion = "city" }: BookingWorkspaceProps) {
  const [records, setRecords] = useState<BookingRecord[]>(initialRecords);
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
