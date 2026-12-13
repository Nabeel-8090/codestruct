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

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Payout Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function PayoutPanel({ initialRecords = [], defaultRegion = "usd" }: PayoutWorkspaceProps) {
  const [records, setRecords] = useState<PayoutRecord[]>(initialRecords);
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
