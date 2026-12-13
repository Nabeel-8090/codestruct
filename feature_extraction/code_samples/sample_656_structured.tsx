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

export function WebhookCard({ initialRecords = [] }: WebhookWorkspaceProps) {
  const [records] = useState<WebhookRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Webhook Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
