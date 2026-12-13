import React, { useMemo, useState } from "react";
import * as stripeLib from "stripe";

export type SubscriptionStatus = "trial" | "active" | "past_due" | "canceled";
export type SubscriptionTier = "team" | "business" | "enterprise";

export interface SubscriptionRecord {
  id: string;
  label: string;
  seatPrice: number;
  seatCount: number;
  region: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  active: boolean;
  priority?: number;
}

export interface SubscriptionSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface SubscriptionWorkspaceProps {
  initialRecords?: SubscriptionRecord[];
  defaultRegion?: string;
  onExport?: (summary: SubscriptionSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: SubscriptionRecord): number {
  if (!record || record.seatPrice < 0 || record.seatCount <= 0) {
    return 0;
  }
  return record.seatPrice * record.seatCount;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Subscription Overview</h2>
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
        placeholder="Filter subscriptions..."
      />
      <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="all">All</option>
        <option value="trial">trial</option>
        <option value="active">active</option>
        <option value="past_due">past_due</option>
        <option value="canceled">canceled</option>
      </select>
    </div>
  );
}

function RecordRow({ record, onToggle }: { record: SubscriptionRecord; onToggle: (id: string) => void }) {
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

export function SubscriptionWorkspace({ initialRecords = [], defaultRegion = "us" }: SubscriptionWorkspaceProps) {
  const [records, setRecords] = useState<SubscriptionRecord[]>(initialRecords);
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
