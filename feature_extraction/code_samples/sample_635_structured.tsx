import React, { useMemo, useState } from "react";

export type IdentityStatus = "valid" | "mfa_pending" | "locked" | "revoked";
export type IdentityTier = "member" | "admin" | "owner";

export interface IdentityRecord {
  id: string;
  label: string;
  riskScore: number;
  attempts: number;
  region: string;
  tier: IdentityTier;
  status: IdentityStatus;
  active: boolean;
  priority?: number;
}

export interface IdentitySummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface IdentityWorkspaceProps {
  initialRecords?: IdentityRecord[];
  defaultRegion?: string;
  onExport?: (summary: IdentitySummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: IdentityRecord): number {
  if (!record || record.riskScore < 0 || record.attempts <= 0) {
    return 0;
  }
  return record.riskScore * record.attempts;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Identity Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function IdentityPanel({ initialRecords = [], defaultRegion = "web" }: IdentityWorkspaceProps) {
  const [records, setRecords] = useState<IdentityRecord[]>(initialRecords);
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
