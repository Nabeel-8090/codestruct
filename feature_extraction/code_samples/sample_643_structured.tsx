import React, { useMemo, useState } from "react";

export type InventoryStatus = "available" | "reserved" | "low" | "depleted";
export type InventoryTier = "bronze" | "silver" | "gold";

export interface InventoryRecord {
  id: string;
  label: string;
  unitCost: number;
  onHand: number;
  region: string;
  tier: InventoryTier;
  status: InventoryStatus;
  active: boolean;
  priority?: number;
}

export interface InventorySummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface InventoryWorkspaceProps {
  initialRecords?: InventoryRecord[];
  defaultRegion?: string;
  onExport?: (summary: InventorySummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: InventoryRecord): number {
  if (!record || record.unitCost < 0 || record.onHand <= 0) {
    return 0;
  }
  return record.unitCost * record.onHand;
}

function SummaryHeader({ totalCount, totalValue }: { totalCount: number; totalValue: number }) {
  return (
    <header className="summary-header">
      <h2>Inventory Overview</h2>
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
        placeholder="Filter inventorys..."
      />
      <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="all">All</option>
        <option value="available">available</option>
        <option value="reserved">reserved</option>
        <option value="low">low</option>
        <option value="depleted">depleted</option>
      </select>
    </div>
  );
}

function RecordRow({ record, onToggle }: { record: InventoryRecord; onToggle: (id: string) => void }) {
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

export function InventoryWorkspace({ initialRecords = [], defaultRegion = "east" }: InventoryWorkspaceProps) {
  const [records, setRecords] = useState<InventoryRecord[]>(initialRecords);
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
