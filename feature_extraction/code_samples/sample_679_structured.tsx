import React, { useMemo, useState } from "react";
import * as stripeLib from "stripe";

export type PayoutStatus = "pending" | "clearing" | "settled" | "returned";
export type PayoutTier = "ach" | "wire" | "instant";

export interface PayoutRecord {
  id: string;
  label: string;
  grossCents: number;
  feeBasis: number;
  region: string;
  tier: PayoutTier;
  status: PayoutStatus;
  active: boolean;
  priority?: number;
}

export interface PayoutSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface PayoutWorkspaceProps {
  initialRecords?: PayoutRecord[];
  defaultRegion?: string;
  onExport?: (summary: PayoutSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: PayoutRecord): number {
  if (!record || record.grossCents < 0 || record.feeBasis <= 0) {
    return 0;
  }
  return record.grossCents * record.feeBasis;
}

export function PayoutCard({ initialRecords = [] }: PayoutWorkspaceProps) {
  const [records] = useState<PayoutRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Payout Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
