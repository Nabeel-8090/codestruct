import React, { useMemo, useState } from "react";
import * as joseLib from "jose";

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

export function IdentityCard({ initialRecords = [] }: IdentityWorkspaceProps) {
  const [records] = useState<IdentityRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Identity Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
