import React, { useMemo, useState } from "react";
import lodash from "lodash";

export type TelemetryStatus = "nominal" | "elevated" | "degraded" | "critical";
export type TelemetryTier = "edge" | "core" | "batch";

export interface TelemetryRecord {
  id: string;
  label: string;
  latencyMs: number;
  sampleCount: number;
  region: string;
  tier: TelemetryTier;
  status: TelemetryStatus;
  active: boolean;
  priority?: number;
}

export interface TelemetrySummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface TelemetryWorkspaceProps {
  initialRecords?: TelemetryRecord[];
  defaultRegion?: string;
  onExport?: (summary: TelemetrySummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: TelemetryRecord): number {
  if (!record || record.latencyMs < 0 || record.sampleCount <= 0) {
    return 0;
  }
  return record.latencyMs * record.sampleCount;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Telemetry Overview</h2>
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
        placeholder="Filter telemetrys..."
      />
      <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="all">All</option>
        <option value="nominal">nominal</option>
        <option value="elevated">elevated</option>
        <option value="degraded">degraded</option>
        <option value="critical">critical</option>
      </select>
    </div>
  );
}

function RecordRow({ record, onToggle }: { record: TelemetryRecord; onToggle: (id: string) => void }) {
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

export function TelemetryWorkspace({ initialRecords = [], defaultRegion = "us_east" }: TelemetryWorkspaceProps) {
  const [records, setRecords] = useState<TelemetryRecord[]>(initialRecords);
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
