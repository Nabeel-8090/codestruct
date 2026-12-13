import React, { useMemo, useState } from "react";

export type ClinicStatus = "scheduled" | "checked_in" | "completed" | "missed";
export type ClinicTier = "general" | "specialist" | "urgent";

export interface ClinicRecord {
  id: string;
  label: string;
  consultFee: number;
  durationSlots: number;
  region: string;
  tier: ClinicTier;
  status: ClinicStatus;
  active: boolean;
  priority?: number;
}

export interface ClinicSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface ClinicWorkspaceProps {
  initialRecords?: ClinicRecord[];
  defaultRegion?: string;
  onExport?: (summary: ClinicSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: ClinicRecord): number {
  if (!record || record.consultFee < 0 || record.durationSlots <= 0) {
    return 0;
  }
  return record.consultFee * record.durationSlots;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Clinic Overview</h2>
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
        placeholder="Filter clinics..."
      />
      <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="all">All</option>
        <option value="scheduled">scheduled</option>
        <option value="checked_in">checked_in</option>
        <option value="completed">completed</option>
        <option value="missed">missed</option>
      </select>
    </div>
  );
}

function RecordRow({ record, onToggle }: { record: ClinicRecord; onToggle: (id: string) => void }) {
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

export function ClinicWorkspace({ initialRecords = [], defaultRegion = "north" }: ClinicWorkspaceProps) {
  const [records, setRecords] = useState<ClinicRecord[]>(initialRecords);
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
