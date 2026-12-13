import React, { useMemo, useState } from "react";
import dayjs from "dayjs";

function formatAmount(val) {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record) {
  if (!record || record.creditValue < 0 || record.lessonsDone <= 0) {
    return 0;
  }
  return record.creditValue * record.lessonsDone;
}

function SummaryHeader({ totalCount, totalValue }) {
  return (
    <header className="summary-header">
      <h2>Course Overview</h2>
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
}) {
  return (
    <div className="filter-toolbar">
      <input
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Filter courses..."
      />
      <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="all">All</option>
        <option value="enrolled">enrolled</option>
        <option value="in_progress">in_progress</option>
        <option value="completed">completed</option>
        <option value="dropped">dropped</option>
      </select>
    </div>
  );
}

function RecordRow({ record, onToggle }) {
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

function RegionBreakdownPanel({ records }) {
  const totals = useMemo(() => {
    const map = {};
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

function QuickAddForm({ onAdd }) {
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("10");

  const handleSubmit = (e) => {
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
        placeholder="New course label"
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

export function CourseConsole({ initialRecords = [], defaultRegion = "cs", onExport }) {
  const [records, setRecords] = useState(initialRecords);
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

  const handleToggle = (id) => {
    setRecords((prev) =>
      prev.map((item) => (item.id === id ? { ...item, active: !item.active } : item))
    );
  };

  const handleAdd = (label, val) => {
    const next = {
      id: String(Date.now()),
      label,
      creditValue: val,
      lessonsDone: 1,
      region: defaultRegion,
      tier: "audit",
      status: "enrolled",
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
