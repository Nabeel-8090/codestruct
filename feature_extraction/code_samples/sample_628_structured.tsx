import React, { useMemo, useState } from "react";
import * as decimaljsLib from "decimal.js";

export type PayrollStatus = "open" | "approved" | "disbursed" | "held";
export type PayrollTier = "hourly" | "salaried" | "contractor";

export interface PayrollRecord {
  id: string;
  label: string;
  hourlyRate: number;
  hoursWorked: number;
  region: string;
  tier: PayrollTier;
  status: PayrollStatus;
  active: boolean;
  priority?: number;
}

export interface PayrollSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface PayrollWorkspaceProps {
  initialRecords?: PayrollRecord[];
  defaultRegion?: string;
  onExport?: (summary: PayrollSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: PayrollRecord): number {
  if (!record || record.hourlyRate < 0 || record.hoursWorked <= 0) {
    return 0;
  }
  return record.hourlyRate * record.hoursWorked;
}

export function PayrollCard({ initialRecords = [] }: PayrollWorkspaceProps) {
  const [records] = useState<PayrollRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Payroll Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
