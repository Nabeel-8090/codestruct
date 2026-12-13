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

export function SprintCard({ initialRecords = [] }: SprintWorkspaceProps) {
  const [records] = useState<SprintRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Sprint Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
