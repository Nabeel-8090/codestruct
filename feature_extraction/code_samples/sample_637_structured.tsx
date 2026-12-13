import React, { useMemo, useState } from "react";
import dayjs from "dayjs";

export type CourseStatus = "enrolled" | "in_progress" | "completed" | "dropped";
export type CourseTier = "audit" | "verified" | "cohort";

export interface CourseRecord {
  id: string;
  label: string;
  creditValue: number;
  lessonsDone: number;
  region: string;
  tier: CourseTier;
  status: CourseStatus;
  active: boolean;
  priority?: number;
}

export interface CourseSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface CourseWorkspaceProps {
  initialRecords?: CourseRecord[];
  defaultRegion?: string;
  onExport?: (summary: CourseSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: CourseRecord): number {
  if (!record || record.creditValue < 0 || record.lessonsDone <= 0) {
    return 0;
  }
  return record.creditValue * record.lessonsDone;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Course Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function CoursePanel({ initialRecords = [], defaultRegion = "cs" }: CourseWorkspaceProps) {
  const [records, setRecords] = useState<CourseRecord[]>(initialRecords);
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
