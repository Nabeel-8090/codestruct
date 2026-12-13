import React, { useMemo, useState } from "react";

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

export function BookingCard({ initialRecords = [] }: BookingWorkspaceProps) {
  const [records] = useState<BookingRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Booking Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
