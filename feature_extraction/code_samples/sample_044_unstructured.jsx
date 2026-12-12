import React, { useEffect, useState } from 'react';

export default function RecordsGridManager({
  data,
  cols,
  rowsPerPage,
  defaultSort,
  allowExport,
  allowDelete,
  onBulkUpdate,
  onRowClick,
}) {
  const [query, setQuery] = useState('');
  const [statusVal, setStatusVal] = useState('all');
  const [categoryVal, setCategoryVal] = useState('all');
  const [sortCol, setSortCol] = useState(defaultSort || 'name');
  const [sortDir, setSortDir] = useState('asc');
  const [pickedIds, setPickedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [bannerMsg, setBannerMsg] = useState('');
  const [confirmMode, setConfirmMode] = useState('');
  const [processedRows, setProcessedRows] = useState([]);

  useEffect(() => {
    let list = Array.isArray(data) ? [...data] : [];
    if (statusVal !== 'all') {
      list = list.filter((item) => item.status === statusVal);
    }
    if (categoryVal !== 'all') {
      list = list.filter((item) => item.category === categoryVal);
    }
    if (query.trim() !== '') {
      const q = query.trim().toLowerCase();
      list = list.filter((item) => {
        const n = (item.name || '').toLowerCase();
        const o = (item.owner || '').toLowerCase();
        const c = (item.category || '').toLowerCase();
        const i = String(item.id || '').toLowerCase();
        return n.includes(q) || o.includes(q) || c.includes(q) || i.includes(q);
      });
    }

    list.sort((a, b) => {
      if (sortCol === 'amount' || sortCol === 'count' || sortCol === 'score') {
        const na = Number(a[sortCol] || 0);
        const nb = Number(b[sortCol] || 0);
        return sortDir === 'asc' ? na - nb : nb - na;
      } else if (sortCol === 'updatedAt' || sortCol === 'createdAt') {
        const da = new Date(a[sortCol] || 0).getTime();
        const db = new Date(b[sortCol] || 0).getTime();
        return sortDir === 'asc' ? da - db : db - da;
      } else {
        const sa = String(a[sortCol] || '').toLowerCase();
        const sb = String(b[sortCol] || '').toLowerCase();
        if (sa < sb) return sortDir === 'asc' ? -1 : 1;
        if (sa > sb) return sortDir === 'asc' ? 1 : -1;
        return 0;
      }
    });

    setProcessedRows(list);
    setCurrentPage(1);
  }, [data, query, statusVal, categoryVal, sortCol, sortDir]);

  const limit = rowsPerPage || 10;
  const maxPages = Math.max(1, Math.ceil(processedRows.length / limit));
  const sliceStart = (currentPage - 1) * limit;
  const pageItems = processedRows.slice(sliceStart, sliceStart + limit);

  const handleHeaderClick = (key) => {
    if (sortCol === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(key);
      setSortDir('asc');
    }
  };

  const handleBulkActivate = () => {
    const targets = processedRows.filter((r) => pickedIds.includes(r.id));
    if (targets.length === 0) return;
    if (onBulkUpdate) onBulkUpdate('approve', targets);
    setBannerMsg(`Activated ${targets.length} item(s).`);
    setPickedIds([]);
    setConfirmMode('');
  };

  const handleBulkArchive = () => {
    const targets = processedRows.filter((r) => pickedIds.includes(r.id));
    if (targets.length === 0) return;
    if (onBulkUpdate) onBulkUpdate('archive', targets);
    setBannerMsg(`Archived ${targets.length} item(s).`);
    setPickedIds([]);
    setConfirmMode('');
  };

  const handleBulkFlag = () => {
    const targets = processedRows.filter((r) => pickedIds.includes(r.id));
    if (targets.length === 0) return;
    if (onBulkUpdate) onBulkUpdate('flag', targets);
    setBannerMsg(`Flagged ${targets.length} item(s).`);
    setPickedIds([]);
    setConfirmMode('');
  };

  const handleBulkExport = () => {
    const targets = processedRows.filter((r) => pickedIds.includes(r.id));
    if (targets.length === 0) return;
    if (onBulkUpdate) onBulkUpdate('export', targets);
    setBannerMsg(`Prepared export for ${targets.length} item(s).`);
  };

  const handleBulkRemove = () => {
    const targets = processedRows.filter((r) => pickedIds.includes(r.id));
    if (targets.length === 0) return;
    if (confirmMode !== 'delete') {
      setConfirmMode('delete');
      return;
    }
    if (onBulkUpdate) onBulkUpdate('delete', targets);
    setBannerMsg(`Removed ${targets.length} item(s).`);
    setPickedIds([]);
    setConfirmMode('');
  };

  return (
    <div style={{ border: '1px solid #d1d5db', borderRadius: 10, padding: 16, backgroundColor: '#fff' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12, alignItems: 'center' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter rows..."
          style={{ flex: 1, minWidth: 180, padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 }}
        />
        <select value={statusVal} onChange={(e) => setStatusVal(e.target.value)} style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13 }}>
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="flagged">Flagged</option>
          <option value="archived">Archived</option>
        </select>
        <select value={categoryVal} onChange={(e) => setCategoryVal(e.target.value)} style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13 }}>
          <option value="all">All Categories</option>
          <option value="billing">Billing</option>
          <option value="inventory">Inventory</option>
          <option value="support">Support</option>
        </select>
        <span style={{ fontSize: 12, color: '#6b7280' }}>{processedRows.length} rows</span>
      </div>

      {bannerMsg ? (
        <div style={{ padding: '6px 10px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6, marginBottom: 10, fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
          <span>{bannerMsg}</span>
          <button type="button" onClick={() => setBannerMsg('')} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>✕</button>
        </div>
      ) : null}

      {pickedIds.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, marginBottom: 10 }}>
          <strong style={{ fontSize: 13, color: '#1e40af' }}>{pickedIds.length} selected</strong>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" onClick={handleBulkActivate} style={{ padding: '4px 9px', fontSize: 12 }}>Activate</button>
            <button type="button" onClick={handleBulkArchive} style={{ padding: '4px 9px', fontSize: 12 }}>Archive</button>
            <button type="button" onClick={handleBulkFlag} style={{ padding: '4px 9px', fontSize: 12 }}>Flag</button>
            {allowExport !== false ? <button type="button" onClick={handleBulkExport} style={{ padding: '4px 9px', fontSize: 12 }}>Export</button> : null}
            {allowDelete ? (
              <button type="button" onClick={handleBulkRemove} style={{ padding: '4px 9px', fontSize: 12, color: '#b91c1c' }}>
                {confirmMode === 'delete' ? 'Confirm Delete' : 'Delete'}
              </button>
            ) : null}
            <button type="button" onClick={() => { setPickedIds([]); setConfirmMode(''); }} style={{ padding: '4px 8px', fontSize: 12 }}>Reset</button>
          </div>
        </div>
      ) : null}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb' }}>
              <th style={{ padding: 10, borderBottom: '1px solid #e5e7eb', width: 32 }}>
                <input
                  type="checkbox"
                  checked={pageItems.length > 0 && pageItems.every((item) => pickedIds.includes(item.id))}
                  onChange={(e) => {
                    if (e.target.checked) {
                      const merged = [...pickedIds];
                      pageItems.forEach((item) => {
                        if (!merged.includes(item.id)) merged.push(item.id);
                      });
                      setPickedIds(merged);
                    } else {
                      const pageSet = pageItems.map((item) => item.id);
                      setPickedIds(pickedIds.filter((id) => !pageSet.includes(id)));
                    }
                  }}
                />
              </th>
              {(cols || []).map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable !== false && handleHeaderClick(col.key)}
                  style={{
                    padding: 10,
                    borderBottom: '1px solid #e5e7eb',
                    textAlign: col.align || 'left',
                    fontSize: 12,
                    cursor: col.sortable !== false ? 'pointer' : 'default',
                  }}
                >
                  {col.label} {col.sortable !== false ? (sortCol === col.key ? (sortDir === 'asc' ? '▲' : '▼') : '⇅') : ''}
                </th>
              ))}
              <th style={{ padding: 10, borderBottom: '1px solid #e5e7eb', textAlign: 'right', fontSize: 12 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={(cols || []).length + 2} style={{ padding: 24, textAlign: 'center', color: '#6b7280', fontSize: 13 }}>
                  No matching entries.
                </td>
              </tr>
            ) : (
              pageItems.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #f3f4f6', backgroundColor: pickedIds.includes(row.id) ? '#f8fafc' : '#fff' }}>
                  <td style={{ padding: 10 }}>
                    <input
                      type="checkbox"
                      checked={pickedIds.includes(row.id)}
                      onChange={() => {
                        if (pickedIds.includes(row.id)) {
                          setPickedIds(pickedIds.filter((id) => id !== row.id));
                        } else {
                          setPickedIds([...pickedIds, row.id]);
                        }
                      }}
                    />
                  </td>
                  {(cols || []).map((col) => (
                    <td key={col.key} style={{ padding: 10, fontSize: 13, textAlign: col.align || 'left' }}>
                      {col.type === 'status' ? (
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 600,
                            backgroundColor: row.status === 'active' ? '#dcfce7' : row.status === 'flagged' ? '#fee2e2' : row.status === 'archived' ? '#f3f4f6' : '#fef3c7',
                            color: row.status === 'active' ? '#166534' : row.status === 'flagged' ? '#991b1b' : row.status === 'archived' ? '#4b5563' : '#92400e',
                          }}
                        >
                          {row.status === 'active' ? 'Active' : row.status === 'flagged' ? 'Flagged' : row.status === 'archived' ? 'Archived' : 'Pending'}
                        </span>
                      ) : col.type === 'currency' ? (
                        row[col.key] !== null && row[col.key] !== undefined ? `$${Number(row[col.key]).toLocaleString()}` : '—'
                      ) : col.type === 'date' ? (
                        row[col.key] ? new Date(row[col.key]).toLocaleDateString() : '—'
                      ) : (
                        row[col.key] ?? '—'
                      )}
                    </td>
                  ))}
                  <td style={{ padding: 10, textAlign: 'right' }}>
                    <button type="button" onClick={() => onRowClick && onRowClick(row)} style={{ padding: '4px 8px', fontSize: 12 }}>
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 12 }}>
        <span>Showing page {currentPage} / {maxPages}</span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" disabled={currentPage <= 1} onClick={() => setCurrentPage(currentPage - 1)} style={{ padding: '4px 10px' }}>Prev</button>
          <button type="button" disabled={currentPage >= maxPages} onClick={() => setCurrentPage(currentPage + 1)} style={{ padding: '4px 10px' }}>Next</button>
        </div>
      </div>
    </div>
  );
}
