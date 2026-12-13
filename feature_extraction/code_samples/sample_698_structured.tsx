import React, { useMemo, useState } from "react";
import * as datefnsLib from "date-fns";

export type FleetStatus = "idle" | "en_route" | "maintenance" | "offline";
export type FleetTier = "van" | "truck" | "cargo";

export interface FleetRecord {
  id: string;
  label: string;
  fuelLiters: number;
  tripMiles: number;
  region: string;
  tier: FleetTier;
  status: FleetStatus;
  active: boolean;
  priority?: number;
}

export interface FleetSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface FleetWorkspaceProps {
  initialRecords?: FleetRecord[];
  defaultRegion?: string;
  onExport?: (summary: FleetSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: FleetRecord): number {
  if (!record || record.fuelLiters < 0 || record.tripMiles <= 0) {
    return 0;
  }
  return record.fuelLiters * record.tripMiles;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Fleet Overview</h2>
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
        placeholder="Filter fleets..."
      />
      <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="all">All</option>
        <option value="idle">idle</option>
        <option value="en_route">en_route</option>
        <option value="maintenance">maintenance</option>
        <option value="offline">offline</option>
      </select>
    </div>
  );
}

function RecordRow({ record, onToggle }: { record: FleetRecord; onToggle: (id: string) => void }) {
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

function RegionBreakdownPanel({ records }: { records: readonly FleetRecord[] }) {
  const totals = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of records) {
      map[r.region] = (map[r.region] ?? 0) + computeRecordTotal(r);
    }
    return map;
  }, [records]);

  return (
    <section className="region-breakdown">
      <h3>By Region</h3>
      <ul>
        {Object.entries(totals).map(([region, val]) => (
          <li key={region}>
            <span>{region}</span>
            <strong>{formatAmount(val)}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

function QuickAddForm({ onAdd }: { onAdd: (label: string, val: number) => void }) {
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("10");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(amount);
    if (!label.trim() || !Number.isFinite(parsed) || parsed <= 0) {
      return;
    }
    onAdd(label.trim(), parsed);
    setLabel("");
  };

  return (
    <form onSubmit={handleSubmit} className="quick-add-form">
      <input
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="New fleet label"
      />
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <button type="submit">Add</button>
    </form>
  );
}

export function FleetConsole({ initialRecords = [], defaultRegion = "zone_a", onExport }: FleetWorkspaceProps) {
  const [records, setRecords] = useState<FleetRecord[]>(initialRecords);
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

  const handleAdd = (label: string, val: number) => {
    const next: FleetRecord = {
      id: String(Date.now()),
      label,
      fuelLiters: val,
      tripMiles: 1,
      region: defaultRegion,
      tier: "van",
      status: "idle",
      active: true,
    };
    setRecords((prev) => [next, ...prev]);
  };

  const handleExportClick = () => {
    if (!onExport) return;
    onExport({
      count: filtered.length,
      activeCount: filtered.filter((r) => r.active).length,
      grossTotal: totalValue,
      adjustedTotal: totalValue,
      warnings: [],
    });
  };

  return (
    <section className="console-panel">
      <SummaryHeader totalCount={filtered.length} totalValue={totalValue} />
      <FilterToolbar
        query={query}
        statusFilter={statusFilter}
        onQueryChange={setQuery}
        onStatusChange={setStatusFilter}
      />
      <QuickAddForm onAdd={handleAdd} />
      <ul>
        {filtered.map((item) => (
          <RecordRow key={item.id} record={item} onToggle={handleToggle} />
        ))}
      </ul>
      <RegionBreakdownPanel records={filtered} />
      {onExport && (
        <button type="button" onClick={handleExportClick}>
          Export Snapshot
        </button>
      )}
    </section>
  );
}
