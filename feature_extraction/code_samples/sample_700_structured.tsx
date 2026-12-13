import React, { useMemo, useState } from "react";
import dayjs from "dayjs";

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

export function AuditCard({ initialRecords = [] }: AuditWorkspaceProps) {
  const [records] = useState<AuditRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Audit Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
