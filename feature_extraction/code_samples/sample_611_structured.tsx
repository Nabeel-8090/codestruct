import React, { useMemo, useState } from "react";
import lodash from "lodash";

export type CatalogStatus = "draft" | "published" | "archived" | "flagged";
export type CatalogTier = "retail" | "wholesale" | "outlet";

export interface CatalogRecord {
  id: string;
  label: string;
  listPrice: number;
  stockUnits: number;
  region: string;
  tier: CatalogTier;
  status: CatalogStatus;
  active: boolean;
  priority?: number;
}

export interface CatalogSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface CatalogWorkspaceProps {
  initialRecords?: CatalogRecord[];
  defaultRegion?: string;
  onExport?: (summary: CatalogSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: CatalogRecord): number {
  if (!record || record.listPrice < 0 || record.stockUnits <= 0) {
    return 0;
  }
  return record.listPrice * record.stockUnits;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Catalog Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function CatalogPanel({ initialRecords = [], defaultRegion = "us" }: CatalogWorkspaceProps) {
  const [records, setRecords] = useState<CatalogRecord[]>(initialRecords);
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
