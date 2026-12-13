import React, { useMemo, useState } from "react";
import * as stripeLib from "stripe";

export type SubscriptionStatus = "trial" | "active" | "past_due" | "canceled";
export type SubscriptionTier = "team" | "business" | "enterprise";

export interface SubscriptionRecord {
  id: string;
  label: string;
  seatPrice: number;
  seatCount: number;
  region: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  active: boolean;
  priority?: number;
}

export interface SubscriptionSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface SubscriptionWorkspaceProps {
  initialRecords?: SubscriptionRecord[];
  defaultRegion?: string;
  onExport?: (summary: SubscriptionSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: SubscriptionRecord): number {
  if (!record || record.seatPrice < 0 || record.seatCount <= 0) {
    return 0;
  }
  return record.seatPrice * record.seatCount;
}

export function SubscriptionCard({ initialRecords = [] }: SubscriptionWorkspaceProps) {
  const [records] = useState<SubscriptionRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Subscription Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
