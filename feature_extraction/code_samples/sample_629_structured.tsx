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

export function ClinicCard({ initialRecords = [] }: ClinicWorkspaceProps) {
  const [records] = useState<ClinicRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Clinic Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
