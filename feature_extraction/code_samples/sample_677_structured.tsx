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

export function CourseCard({ initialRecords = [] }: CourseWorkspaceProps) {
  const [records] = useState<CourseRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Course Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
