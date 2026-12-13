import React, { useMemo, useState } from "react";
import dayjs from "dayjs";

export type BookingStatus = "requested" | "confirmed" | "checked_in" | "cancelled";
export type BookingTier = "basic" | "flex" | "premium";

export interface BookingRecord {
  id: string;
  label: string;
  nightlyRate: number;
  nights: number;
  region: string;
  tier: BookingTier;
  status: BookingStatus;
  active: boolean;
  priority?: number;
}

export interface BookingSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface BookingWorkspaceProps {
  initialRecords?: BookingRecord[];
  defaultRegion?: string;
  onExport?: (summary: BookingSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: BookingRecord): number {
  if (!record || record.nightlyRate < 0 || record.nights <= 0) {
    return 0;
  }
  return record.nightlyRate * record.nights;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Booking Overview</h2>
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
        placeholder="Filter bookings..."
      />
      <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="all">All</option>
        <option value="requested">requested</option>
        <option value="confirmed">confirmed</option>
        <option value="checked_in">checked_in</option>
        <option value="cancelled">cancelled</option>
      </select>
    </div>
  );
}

function RecordRow({ record, onToggle }: { record: BookingRecord; onToggle: (id: string) => void }) {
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

function RegionBreakdownPanel({ records }: { records: readonly BookingRecord[] }) {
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
        placeholder="New booking label"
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

export function BookingConsole({ initialRecords = [], defaultRegion = "city", onExport }: BookingWorkspaceProps) {
  const [records, setRecords] = useState<BookingRecord[]>(initialRecords);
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
    const next: BookingRecord = {
      id: String(Date.now()),
      label,
      nightlyRate: val,
      nights: 1,
      region: defaultRegion,
      tier: "basic",
      status: "requested",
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
