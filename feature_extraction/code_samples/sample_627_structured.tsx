import React, { useMemo, useState } from "react";

export type CampaignStatus = "paused" | "active" | "capped" | "ended";
export type CampaignTier = "local" | "regional" | "global";

export interface CampaignRecord {
  id: string;
  label: string;
  bidCents: number;
  impressions: number;
  region: string;
  tier: CampaignTier;
  status: CampaignStatus;
  active: boolean;
  priority?: number;
}

export interface CampaignSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface CampaignWorkspaceProps {
  initialRecords?: CampaignRecord[];
  defaultRegion?: string;
  onExport?: (summary: CampaignSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: CampaignRecord): number {
  if (!record || record.bidCents < 0 || record.impressions <= 0) {
    return 0;
  }
  return record.bidCents * record.impressions;
}

export function CampaignCard({ initialRecords = [] }: CampaignWorkspaceProps) {
  const [records] = useState<CampaignRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Campaign Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
