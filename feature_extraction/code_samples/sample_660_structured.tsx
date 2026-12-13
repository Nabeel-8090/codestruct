import React, { useMemo, useState } from "react";

export type AuditStatus = "recorded" | "flagged" | "reviewed" | "archived";
export type AuditTier = "read" | "write" | "admin";

export interface AuditRecord {
  id: string;
  label: string;
  severityRank: number;
  affectedRows: number;
  region: string;
  tier: AuditTier;
  status: AuditStatus;
  active: boolean;
  priority?: number;
}

export interface AuditSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface AuditWorkspaceProps {
  initialRecords?: AuditRecord[];
  defaultRegion?: string;
  onExport?: (summary: AuditSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: AuditRecord): number {
  if (!record || record.severityRank < 0 || record.affectedRows <= 0) {
    return 0;
  }
  return record.severityRank * record.affectedRows;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Audit Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function AuditPanel({ initialRecords = [], defaultRegion = "auth" }: AuditWorkspaceProps) {
  const [records, setRecords] = useState<AuditRecord[]>(initialRecords);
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
