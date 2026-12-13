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

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Ticket Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function TicketPanel({ initialRecords = [], defaultRegion = "billing" }: TicketWorkspaceProps) {
  const [records, setRecords] = useState<TicketRecord[]>(initialRecords);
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
