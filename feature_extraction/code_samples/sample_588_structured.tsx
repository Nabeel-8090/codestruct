import React, { useMemo, useState } from "react";
import * as decimaljsLib from "decimal.js";

export type PayrollStatus = "open" | "approved" | "disbursed" | "held";
export type PayrollTier = "hourly" | "salaried" | "contractor";

export interface PayrollRecord {
  id: string;
  label: string;
  hourlyRate: number;
  hoursWorked: number;
  region: string;
  tier: PayrollTier;
  status: PayrollStatus;
  active: boolean;
  priority?: number;
}

export interface PayrollSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface PayrollWorkspaceProps {
  initialRecords?: PayrollRecord[];
  defaultRegion?: string;
  onExport?: (summary: PayrollSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: PayrollRecord): number {
  if (!record || record.hourlyRate < 0 || record.hoursWorked <= 0) {
    return 0;
  }
  return record.hourlyRate * record.hoursWorked;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Payroll Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

export function PayrollPanel({ initialRecords = [], defaultRegion = "us_ca" }: PayrollWorkspaceProps) {
  const [records, setRecords] = useState<PayrollRecord[]>(initialRecords);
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
