import React, { useState } from 'react';

export function AuditLogTimeline(props: any) {
  const [searchText, setSearchText] = useState<any>('');
  const [sev, setSev] = useState<any>('all');
  const [act, setAct] = useState<any>('all');
  const [openRows, setOpenRows] = useState<any>({});
  const [diffChangedOnly, setDiffChangedOnly] = useState<any>(true);
  const [currentPage, setCurrentPage] = useState<any>(1);
  const [sortDir, setSortDir] = useState<any>('desc');

  const allLogs = props.entries || [];
  const limit = props.pageSize || 15;
  const q = String(searchText || '').trim().toLowerCase();

  const matching: any[] = [];
  for (let i = 0; i < allLogs.length; i++) {
    const item = allLogs[i];
    if (sev !== 'all' && item.severity !== sev) {
      continue;
    }
    if (act !== 'all' && item.action !== act) {
      continue;
    }
    if (q !== '') {
      const aName = item.actor && item.actor.name ? String(item.actor.name).toLowerCase() : '';
      const aMail = item.actor && item.actor.email ? String(item.actor.email).toLowerCase() : '';
      const tId = item.targetId ? String(item.targetId).toLowerCase() : '';
      if (aName.indexOf(q) === -1 && aMail.indexOf(q) === -1 && tId.indexOf(q) === -1) {
        continue;
      }
    }
    matching.push(item);
  }

  matching.sort((a: any, b: any) => {
    const ta = new Date(a.timestamp).getTime() || 0;
    const tb = new Date(b.timestamp).getTime() || 0;
    return sortDir === 'desc' ? tb - ta : ta - tb;
  });

  const pageTotal = Math.max(1, Math.ceil(matching.length / limit));
  const activePage = currentPage > pageTotal ? pageTotal : currentPage < 1 ? 1 : currentPage;
  const offset = (activePage - 1) * limit;
  const pageItems = matching.slice(offset, offset + limit);

  let criticalCount = 0;
  let warningCount = 0;
  let infoCount = 0;
  for (let i = 0; i < matching.length; i++) {
    if (matching[i].severity === 'critical') criticalCount++;
    else if (matching[i].severity === 'warning') warningCount++;
    else infoCount++;
  }

  return (
    <div className="audit-timeline-root">
      <div className="audit-filters">
        <input
          type="text"
          placeholder="Search actor name, email, or target ID..."
          value={searchText}
          onChange={(e: any) => {
            setSearchText(e.target.value);
            setCurrentPage(1);
          }}
        />
        <select
          value={sev}
          onChange={(e: any) => {
            setSev(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="all">All Severities ({matching.length})</option>
          <option value="info">Info ({infoCount})</option>
          <option value="warning">Warning ({warningCount})</option>
          <option value="critical">Critical ({criticalCount})</option>
        </select>
        <select
          value={act}
          onChange={(e: any) => {
            setAct(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="all">All Actions</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
          <option value="login">Login</option>
          <option value="permission">Permission</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setSortDir(sortDir === 'desc' ? 'asc' : 'desc');
          }}
        >
          Order: {sortDir === 'desc' ? 'Newest' : 'Oldest'}
        </button>
        <button
          type="button"
          onClick={() => {
            setSearchText('');
            setSev('all');
            setAct('all');
            setCurrentPage(1);
          }}
        >
          Reset
        </button>
        {props.onExportFiltered ? (
          <button
            type="button"
            onClick={() => {
              props.onExportFiltered(matching);
            }}
          >
            Export ({matching.length})
          </button>
        ) : null}
      </div>

      <div className="audit-list">
        {pageItems.length === 0 ? (
          <div className="audit-empty">No matching audit events found.</div>
        ) : (
          pageItems.map((entry: any) => {
            const isOpen = !!openRows[entry.id];
            const d = new Date(entry.timestamp);
            const tsLabel = isNaN(d.getTime())
              ? String(entry.timestamp)
              : d.toISOString().replace('T', ' ').slice(0, 19);

            const beforeObj = entry.beforeState || {};
            const afterObj = entry.afterState || {};
            const keyMap: any = {};
            const bKeys = Object.keys(beforeObj);
            const aKeys = Object.keys(afterObj);
            for (let k = 0; k < bKeys.length; k++) keyMap[bKeys[k]] = true;
            for (let k = 0; k < aKeys.length; k++) keyMap[aKeys[k]] = true;
            const mergedKeys = Object.keys(keyMap).sort();

            const rowsToRender: any[] = [];
            for (let k = 0; k < mergedKeys.length; k++) {
              const key = mergedKeys[k];
              const inB = Object.prototype.hasOwnProperty.call(beforeObj, key);
              const inA = Object.prototype.hasOwnProperty.call(afterObj, key);
              const bVal = inB
                ? typeof beforeObj[key] === 'object' && beforeObj[key] !== null
                  ? JSON.stringify(beforeObj[key])
                  : String(beforeObj[key])
                : '-';
              const aVal = inA
                ? typeof afterObj[key] === 'object' && afterObj[key] !== null
                  ? JSON.stringify(afterObj[key])
                  : String(afterObj[key])
                : '-';
              const status = !inB && inA ? 'added' : inB && !inA ? 'removed' : bVal !== aVal ? 'changed' : 'unchanged';
              if (diffChangedOnly && status === 'unchanged') continue;
              rowsToRender.push({ key, status, bVal, aVal });
            }

            return (
              <div key={entry.id} className={'audit-card severity-' + entry.severity}>
                <div className="audit-card-head">
                  <div className="audit-summary">
                    <span className="audit-time">{tsLabel}</span>
                    <span className="audit-severity-pill">
                      {entry.severity ? String(entry.severity).toUpperCase() : 'INFO'}
                    </span>
                    <span className="audit-action-pill">{entry.action}</span>
                    <strong className="audit-actor">
                      {entry.actor && entry.actor.name ? entry.actor.name : 'Unknown'}
                    </strong>
                    <span className="audit-email">
                      ({entry.actor && entry.actor.email ? entry.actor.email : 'n/a'})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...openRows };
                      next[entry.id] = !next[entry.id];
                      setOpenRows(next);
                    }}
                  >
                    {isOpen ? 'Hide Diff' : 'Inspect Diff'}
                  </button>
                </div>
                <div className="audit-target-line">
                  <span>
                    Target: {entry.targetType} #{entry.targetId}
                  </span>
                  <span>Role: {entry.actor && entry.actor.role ? entry.actor.role : '-'}</span>
                  <span>IP: {entry.ipAddress || '-'}</span>
                </div>
                {isOpen ? (
                  <div className="audit-card-detail">
                    {!entry.beforeState && !entry.afterState ? (
                      <div className="diff-empty">No state payload recorded for this event.</div>
                    ) : (
                      <div className="json-diff-inspector">
                        <div className="diff-toolbar">
                          <span>State Comparison ({rowsToRender.length} fields)</span>
                          <label>
                            <input
                              type="checkbox"
                              checked={diffChangedOnly}
                              onChange={() => setDiffChangedOnly(!diffChangedOnly)}
                            />
                            Show changed fields only
                          </label>
                        </div>
                        <table className="diff-table">
                          <thead>
                            <tr>
                              <th>Field</th>
                              <th>Status</th>
                              <th>Before</th>
                              <th>After</th>
                            </tr>
                          </thead>
                          <tbody>
                            {rowsToRender.map((r: any) => (
                              <tr key={r.key} className={'diff-row diff-' + r.status}>
                                <td className="diff-key">{r.key}</td>
                                <td className="diff-kind">{r.status}</td>
                                <td className="diff-before">
                                  <code>{r.bVal}</code>
                                </td>
                                <td className="diff-after">
                                  <code>{r.aVal}</code>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      <div className="audit-pagination">
        <span>
          Page {activePage} of {pageTotal} ({matching.length} events)
        </span>
        <div className="pagination-buttons">
          <button
            type="button"
            disabled={activePage <= 1}
            onClick={() => setCurrentPage(activePage > 1 ? activePage - 1 : 1)}
          >
            Previous
          </button>
          <button
            type="button"
            disabled={activePage >= pageTotal}
            onClick={() => setCurrentPage(activePage < pageTotal ? activePage + 1 : pageTotal)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
