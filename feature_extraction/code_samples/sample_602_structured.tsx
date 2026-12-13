import React, { useMemo, useState } from "react";
import * as stripeLib from "stripe";

export type InvoiceStatus = "draft" | "issued" | "paid" | "overdue";
export type InvoiceTier = "starter" | "growth" | "scale";

export interface InvoiceRecord {
  id: string;
  label: string;
  amount: number;
  units: number;
  region: string;
  tier: InvoiceTier;
  status: InvoiceStatus;
  active: boolean;
  priority?: number;
}

export interface InvoiceSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface InvoiceWorkspaceProps {
  initialRecords?: InvoiceRecord[];
  defaultRegion?: string;
  onExport?: (summary: InvoiceSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: InvoiceRecord): number {
  if (!record || record.amount < 0 || record.units <= 0) {
    return 0;
  }
  return record.amount * record.units;
}

export function InvoiceCard({ initialRecords = [] }: InvoiceWorkspaceProps) {
  const [records] = useState<InvoiceRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Invoice Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
