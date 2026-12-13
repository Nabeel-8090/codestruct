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

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Invoice Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function InvoicePanel({ initialRecords = [], defaultRegion = "na" }: InvoiceWorkspaceProps) {
  const [records, setRecords] = useState<InvoiceRecord[]>(initialRecords);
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
