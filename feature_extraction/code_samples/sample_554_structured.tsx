import React, { useMemo, useState } from "react";
import dayjs from "dayjs";

export type TicketStatus = "new" | "triaged" | "waiting" | "resolved";
export type TicketTier = "low" | "normal" | "high";

export interface TicketRecord {
  id: string;
  label: string;
  slaMinutes: number;
  escalations: number;
  region: string;
  tier: TicketTier;
  status: TicketStatus;
  active: boolean;
  priority?: number;
}

export interface TicketSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface TicketWorkspaceProps {
  initialRecords?: TicketRecord[];
  defaultRegion?: string;
  onExport?: (summary: TicketSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: TicketRecord): number {
  if (!record || record.slaMinutes < 0 || record.escalations <= 0) {
    return 0;
  }
  return record.slaMinutes * record.escalations;
}

export function TicketCard({ initialRecords = [] }: TicketWorkspaceProps) {
  const [records] = useState<TicketRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Ticket Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
