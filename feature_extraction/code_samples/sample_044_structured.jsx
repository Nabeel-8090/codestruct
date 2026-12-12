import React, { useMemo, useState } from 'react';

const STATUS_CHIP_STYLES = {
  active: { bg: '#dcfce7', text: '#166534', label: 'Active' },
  pending: { bg: '#fef3c7', text: '#92400e', label: 'Pending' },
  archived: { bg: '#f3f4f6', text: '#4b5563', label: 'Archived' },
  flagged: { bg: '#fee2e2', text: '#991b1b', label: 'Flagged' },
};

function filterTableRows(rows, query, statusFilter) {
  const normalizedQuery = query.trim().toLowerCase();

  return rows.filter((row) => {
    if (statusFilter !== 'all' && row.status !== statusFilter) {
      return false;
    }
    if (!normalizedQuery) return true;

    return [row.name, row.owner, row.category, row.id]
      .filter(Boolean)
      .some((field) => String(field).toLowerCase().includes(normalizedQuery));
  });
}

function sortTableRows(rows, sortConfig) {
  if (!sortConfig.key) return rows;
  const factor = sortConfig.direction === 'asc' ? 1 : -1;

  return [...rows].sort((a, b) => {
    const valA = a[sortConfig.key];
    const valB = b[sortConfig.key];
    if (valA === valB) return 0;
    if (valA === null || valA === undefined) return 1;
    if (valB === null || valB === undefined) return -1;
    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * factor;
    }
    return String(valA).localeCompare(String(valB)) * factor;
  });
}

function formatCellValue(value, type) {
  if (value === null || value === undefined) return '—';
  if (type === 'currency') return `$${Number(value).toLocaleString()}`;
  if (type === 'date') return new Date(value).toLocaleDateString();
  return String(value);
}

function useTableControls(rows, defaultSortKey = 'name', pageSize = 10) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: defaultSortKey, direction: 'asc' });
  const [page, setPage] = useState(1);

  const filteredRows = useMemo(
    () => filterTableRows(rows, searchQuery, statusFilter),
    [rows, searchQuery, statusFilter]
  );

  const sortedRows = useMemo(
    () => sortTableRows(filteredRows, sortConfig),
    [filteredRows, sortConfig]
  );

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, safePage, pageSize]);

  const toggleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  const updateSearch = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const updateStatusFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  return {
    searchQuery,
    statusFilter,
    sortConfig,
    page: safePage,
    totalPages,
    totalCount: sortedRows.length,
    pageRows,
    setPage,
    toggleSort,
    updateSearch,
    updateStatusFilter,
  };
}

function useRowSelection(visibleRows) {
  const [selectedIds, setSelectedIds] = useState(() => new Set());

  const allVisibleSelected = visibleRows.length > 0 && visibleRows.every((r) => selectedIds.has(r.id));

  const toggleRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        visibleRows.forEach((r) => next.delete(r.id));
      } else {
        visibleRows.forEach((r) => next.add(r.id));
      }
      return next;
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  return { selectedIds, allVisibleSelected, toggleRow, toggleAllVisible, clearSelection };
}

function TableToolbar({ searchQuery, onSearchChange, statusFilter, onStatusChange, totalCount }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <div style={{ display: 'flex', gap: 8, flex: 1, minWidth: 240 }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name, owner, or ID..."
          style={{ flex: 1, padding: '7px 10px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 }}
        />
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          style={{ padding: '7px 10px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 }}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="flagged">Flagged</option>
          <option value="archived">Archived</option>
        </select>
      </div>
      <span style={{ fontSize: 12, color: '#6b7280' }}>{totalCount} matching records</span>
    </div>
  );
}

function BulkActionBar({ selectedCount, onBulkAction, onClear }) {
  if (selectedCount === 0) return null;

  const actions = [
    { id: 'approve', label: 'Mark Active' },
    { id: 'archive', label: 'Archive' },
    { id: 'export', label: 'Export Selected' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 12px',
        marginBottom: 10,
        borderRadius: 8,
        backgroundColor: '#eff6ff',
        border: '1px solid #bfdbfe',
      }}
    >
      <span style={{ fontSize: 13, fontWeight: 600, color: '#1e40af' }}>
        {selectedCount} row{selectedCount === 1 ? '' : 's'} selected
      </span>
      <div style={{ display: 'flex', gap: 8 }}>
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => onBulkAction(action.id)}
            style={{ padding: '5px 10px', fontSize: 12, borderRadius: 6, border: '1px solid #93c5fd', backgroundColor: '#fff', cursor: 'pointer' }}
          >
            {action.label}
          </button>
        ))}
        <button type="button" onClick={onClear} style={{ padding: '5px 10px', fontSize: 12, border: 'none', background: 'transparent', color: '#4b5563', cursor: 'pointer' }}>
          Clear
        </button>
      </div>
    </div>
  );
}

function SortableHeaderCell({ column, sortConfig, onSort }) {
  const isSorted = sortConfig.key === column.key;
  const indicator = !isSorted ? '⇅' : sortConfig.direction === 'asc' ? '▲' : '▼';

  return (
    <th
      onClick={() => column.sortable !== false && onSort(column.key)}
      style={{
        textAlign: column.align || 'left',
        padding: '10px 12px',
        fontSize: 12,
        fontWeight: 600,
        color: '#374151',
        borderBottom: '1px solid #e5e7eb',
        cursor: column.sortable !== false ? 'pointer' : 'default',
        userSelect: 'none',
      }}
    >
      {column.label} {column.sortable !== false && <span style={{ color: isSorted ? '#2563eb' : '#9ca3af' }}>{indicator}</span>}
    </th>
  );
}

function TableRowItem({ row, columns, isSelected, onToggleSelect, onRowInspect }) {
  const chip = STATUS_CHIP_STYLES[row.status] || STATUS_CHIP_STYLES.pending;

  return (
    <tr style={{ backgroundColor: isSelected ? '#f8fafc' : '#ffffff', borderBottom: '1px solid #f3f4f6' }}>
      <td style={{ padding: '10px 12px', width: 36 }}>
        <input type="checkbox" checked={isSelected} onChange={() => onToggleSelect(row.id)} aria-label={`Select ${row.name}`} />
      </td>
      {columns.map((col) => (
        <td key={col.key} style={{ padding: '10px 12px', fontSize: 13, textAlign: col.align || 'left', color: '#111827' }}>
          {col.type === 'status' ? (
            <span style={{ backgroundColor: chip.bg, color: chip.text, padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600 }}>
              {chip.label}
            </span>
          ) : (
            formatCellValue(row[col.key], col.type)
          )}
        </td>
      ))}
      <td style={{ padding: '10px 12px', textAlign: 'right' }}>
        <button type="button" onClick={() => onRowInspect?.(row)} style={{ padding: '4px 9px', fontSize: 12, borderRadius: 5, border: '1px solid #d1d5db', backgroundColor: '#fff', cursor: 'pointer' }}>
          Inspect
        </button>
      </td>
    </tr>
  );
}

export default function RecordsDataTable({ rows = [], columns = [], pageSize = 10, onBulkAction, onInspectRow }) {
  const table = useTableControls(rows, columns[0]?.key || 'name', pageSize);
  const selection = useRowSelection(table.pageRows);

  const handleBulkAction = (actionId) => {
    const chosenRows = rows.filter((row) => selection.selectedIds.has(row.id));
    onBulkAction?.(actionId, chosenRows);
    if (actionId !== 'export') {
      selection.clearSelection();
    }
  };

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 16, backgroundColor: '#ffffff' }}>
      <TableToolbar
        searchQuery={table.searchQuery}
        onSearchChange={table.updateSearch}
        statusFilter={table.statusFilter}
        onStatusChange={table.updateStatusFilter}
        totalCount={table.totalCount}
      />
      <BulkActionBar
        selectedCount={selection.selectedIds.size}
        onBulkAction={handleBulkAction}
        onClear={selection.clearSelection}
      />

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb' }}>
              <th style={{ padding: '10px 12px', borderBottom: '1px solid #e5e7eb', width: 36 }}>
                <input
                  type="checkbox"
                  checked={selection.allVisibleSelected}
                  onChange={selection.toggleAllVisible}
                  aria-label="Select all visible rows"
                />
              </th>
              {columns.map((col) => (
                <SortableHeaderCell key={col.key} column={col} sortConfig={table.sortConfig} onSort={table.toggleSort} />
              ))}
              <th style={{ padding: '10px 12px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', fontSize: 12, color: '#374151' }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {table.pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 2} style={{ padding: 24, textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
                  No records match the current filters.
                </td>
              </tr>
            ) : (
              table.pageRows.map((row) => (
                <TableRowItem
                  key={row.id}
                  row={row}
                  columns={columns}
                  isSelected={selection.selectedIds.has(row.id)}
                  onToggleSelect={selection.toggleRow}
                  onRowInspect={onInspectRow}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 12, color: '#4b5563' }}>
        <span>Page {table.page} of {table.totalPages}</span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" disabled={table.page <= 1} onClick={() => table.setPage(table.page - 1)} style={{ padding: '5px 10px' }}>
            Previous
          </button>
          <button type="button" disabled={table.page >= table.totalPages} onClick={() => table.setPage(table.page + 1)} style={{ padding: '5px 10px' }}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
