import React, { useMemo, useState } from "react";
import axios from "axios";

export type WebhookStatus = "queued" | "sent" | "retrying" | "dead_letter";
export type WebhookTier = "standard" | "priority" | "realtime";

export interface WebhookRecord {
  id: string;
  label: string;
  payloadBytes: number;
  attempts: number;
  region: string;
  tier: WebhookTier;
  status: WebhookStatus;
  active: boolean;
  priority?: number;
}

export interface WebhookSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface WebhookWorkspaceProps {
  initialRecords?: WebhookRecord[];
  defaultRegion?: string;
  onExport?: (summary: WebhookSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: WebhookRecord): number {
  if (!record || record.payloadBytes < 0 || record.attempts <= 0) {
    return 0;
  }
  return record.payloadBytes * record.attempts;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Webhook Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function WebhookPanel({ initialRecords = [], defaultRegion = "us" }: WebhookWorkspaceProps) {
  const [records, setRecords] = useState<WebhookRecord[]>(initialRecords);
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
