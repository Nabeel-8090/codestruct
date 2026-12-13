import React, { useMemo, useState } from "react";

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

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Subscription Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function SubscriptionPanel({ initialRecords = [], defaultRegion = "us" }: SubscriptionWorkspaceProps) {
  const [records, setRecords] = useState<SubscriptionRecord[]>(initialRecords);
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
