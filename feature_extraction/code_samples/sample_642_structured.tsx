import React, { useMemo, useState } from "react";

export type InvoiceStatus = "draft" | "issued" | "paid" | "overdue";
export type InvoiceTier = "starter" | "growth" | "scale";

export interface InvoiceRecord {
  id: string;
  label: string;
  amount: number;
  units: number;
  region: string;
  tier: InvoiceTier;
  status: InvoiceStatus;
  active: boolean;
  priority?: number;
}

export interface InvoiceSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface InvoiceWorkspaceProps {
  initialRecords?: InvoiceRecord[];
  defaultRegion?: string;
  onExport?: (summary: InvoiceSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: InvoiceRecord): number {
  if (!record || record.amount < 0 || record.units <= 0) {
    return 0;
  }
  return record.amount * record.units;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Invoice Overview</h2>
      <div className="summary-stats">
        <span>Records: {totalCount}</span>
        <span>Total: {formatAmount(totalValue)}</span>
      </div>
    </header>
  );
}

function FilterToolbar({
  query,
  statusFilter,
  onQueryChange,
  onStatusChange,
}: { query: string; statusFilter: string; onQueryChange: (v: string) => void; onStatusChange: (v: string) => void }) {
  return (
    <div className="filter-toolbar">
      <input
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Filter invoices..."
      />
      <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="all">All</option>
        <option value="draft">draft</option>
        <option value="issued">issued</option>
        <option value="paid">paid</option>
        <option value="overdue">overdue</option>
      </select>
    </div>
  );
}

function RecordRow({ record, onToggle }: { record: InvoiceRecord; onToggle: (id: string) => void }) {
  return (
    <li className="record-row">
      <span>{record.label} ({record.region})</span>
      <span>{record.status}</span>
      <strong>{formatAmount(computeRecordTotal(record))}</strong>
      <button type="button" onClick={() => onToggle(record.id)}>
        {record.active ? "Disable" : "Enable"}
      </button>
    </li>
  );
}

export function InvoiceWorkspace({ initialRecords = [], defaultRegion = "na" }: InvoiceWorkspaceProps) {
  const [records, setRecords] = useState<InvoiceRecord[]>(initialRecords);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((r) => {
      const matchesQuery = !q || r.label.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [records, query, statusFilter]);

  const totalValue = useMemo(
    () => filtered.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [filtered]
  );

  const handleToggle = (id: string) => {
    setRecords((prev) =>
      prev.map((item) => (item.id === id ? { ...item, active: !item.active } : item))
    );
  };

  return (
    <section className="workspace-panel" data-region={defaultRegion}>
      <SummaryHeader totalCount={filtered.length} totalValue={totalValue} />
      <FilterToolbar
        query={query}
        statusFilter={statusFilter}
        onQueryChange={setQuery}
        onStatusChange={setStatusFilter}
      />
      <ul>
        {filtered.map((item) => (
          <RecordRow key={item.id} record={item} onToggle={handleToggle} />
        ))}
      </ul>
    </section>
  );
}
