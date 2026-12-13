import React, { useMemo, useState } from "react";
import dayjs from "dayjs";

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

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Campaign Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function CampaignPanel({ initialRecords = [], defaultRegion = "search" }: CampaignWorkspaceProps) {
  const [records, setRecords] = useState<CampaignRecord[]>(initialRecords);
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
