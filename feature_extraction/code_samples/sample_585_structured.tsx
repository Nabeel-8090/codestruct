import React, { useMemo, useState } from "react";
import lodash from "lodash";

export type SprintStatus = "backlog" | "active" | "review" | "done";
export type SprintTier = "core" | "urgent" | "blocker";

export interface SprintRecord {
  id: string;
  label: string;
  storyPoints: number;
  estimateHours: number;
  region: string;
  tier: SprintTier;
  status: SprintStatus;
  active: boolean;
  priority?: number;
}

export interface SprintSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface SprintWorkspaceProps {
  initialRecords?: SprintRecord[];
  defaultRegion?: string;
  onExport?: (summary: SprintSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: SprintRecord): number {
  if (!record || record.storyPoints < 0 || record.estimateHours <= 0) {
    return 0;
  }
  return record.storyPoints * record.estimateHours;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Sprint Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function SprintPanel({ initialRecords = [], defaultRegion = "web" }: SprintWorkspaceProps) {
  const [records, setRecords] = useState<SprintRecord[]>(initialRecords);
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
