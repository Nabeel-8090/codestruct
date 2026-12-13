import React, { useMemo, useState } from "react";
import axios from "axios";

export type DocumentStatus = "uploading" | "verified" | "shared" | "expired";
export type DocumentTier = "private" | "team" | "public";

export interface DocumentRecord {
  id: string;
  label: string;
  byteSize: number;
  chunks: number;
  region: string;
  tier: DocumentTier;
  status: DocumentStatus;
  active: boolean;
  priority?: number;
}

export interface DocumentSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface DocumentWorkspaceProps {
  initialRecords?: DocumentRecord[];
  defaultRegion?: string;
  onExport?: (summary: DocumentSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: DocumentRecord): number {
  if (!record || record.byteSize < 0 || record.chunks <= 0) {
    return 0;
  }
  return record.byteSize * record.chunks;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Document Overview</h2>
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
        placeholder="Filter documents..."
      />
      <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="all">All</option>
        <option value="uploading">uploading</option>
        <option value="verified">verified</option>
        <option value="shared">shared</option>
        <option value="expired">expired</option>
      </select>
    </div>
  );
}

function RecordRow({ record, onToggle }: { record: DocumentRecord; onToggle: (id: string) => void }) {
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

export function DocumentWorkspace({ initialRecords = [], defaultRegion = "s3_us" }: DocumentWorkspaceProps) {
  const [records, setRecords] = useState<DocumentRecord[]>(initialRecords);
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
