import React, { useMemo, useState } from "react";
import axios from "axios";

export type DocumentStatus = "uploading" | "verified" | "shared" | "expired";
export type DocumentTier = "private" | "team" | "public";

export interface DocumentRecord {
  id: string;
  label: string;
  byteSize: number;
  chunks: number;
  region: string;
  tier: DocumentTier;
  status: DocumentStatus;
  active: boolean;
  priority?: number;
}

export interface DocumentSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface DocumentWorkspaceProps {
  initialRecords?: DocumentRecord[];
  defaultRegion?: string;
  onExport?: (summary: DocumentSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: DocumentRecord): number {
  if (!record || record.byteSize < 0 || record.chunks <= 0) {
    return 0;
  }
  return record.byteSize * record.chunks;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Document Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function DocumentPanel({ initialRecords = [], defaultRegion = "s3_us" }: DocumentWorkspaceProps) {
  const [records, setRecords] = useState<DocumentRecord[]>(initialRecords);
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
