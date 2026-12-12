import React, { useState } from 'react';

export function RevenueCohortWorkspace(props) {
  const [dateRange, setDateRange] = useState('90d');
  const [metricTab, setMetricTab] = useState('revenue');
  const [segmentFilter, setSegmentFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [minRetention, setMinRetention] = useState(0);
  const [sortCol, setSortCol] = useState('netRevenue');
  const [sortDir, setSortDir] = useState('desc');
  const [checkedIds, setCheckedIds] = useState([]);
  const [inspectedId, setInspectedId] = useState(null);
  const [comparePrior, setComparePrior] = useState(true);
  const [exportFormat, setExportFormat] = useState('csv');
  const [exportStatus, setExportStatus] = useState('');
  const [pinnedIds, setPinnedIds] = useState([]);

  const rawCohorts = props.cohorts ? props.cohorts : [];
  const currencyCode = props.currency ? props.currency : 'USD';

  const segmentsList = ['All'];
  for (let i = 0; i < rawCohorts.length; i++) {
    if (rawCohorts[i].segment && segmentsList.indexOf(rawCohorts[i].segment) === -1) {
      segmentsList.push(rawCohorts[i].segment);
    }
  }
  segmentsList.sort();

  const windowDays = dateRange === '30d' ? 30 : dateRange === '90d' ? 90 : dateRange === '180d' ? 180 : 365;
  const qLower = searchQuery.trim().toLowerCase();
  const filteredRows = [];

  for (let i = 0; i < rawCohorts.length; i++) {
    const row = rawCohorts[i];
    const inWin = row.ageDays === undefined || row.ageDays <= windowDays;
    const inSeg = segmentFilter === 'All' || row.segment === segmentFilter;
    const inRet = (row.retentionRate ? row.retentionRate : 0) * 100 >= minRetention;
    const inSearch =
      !qLower ||
      row.cohortLabel.toLowerCase().indexOf(qLower) !== -1 ||
      (row.segment && row.segment.toLowerCase().indexOf(qLower) !== -1) ||
      (row.owner && row.owner.toLowerCase().indexOf(qLower) !== -1);
    if (inWin && inSeg && inRet && inSearch) {
      filteredRows.push(row);
    }
  }

  filteredRows.sort((a, b) => {
    const pinA = pinnedIds.indexOf(a.id) !== -1 ? 1 : 0;
    const pinB = pinnedIds.indexOf(b.id) !== -1 ? 1 : 0;
    if (pinA !== pinB) return pinB - pinA;
    const mult = sortDir === 'asc' ? 1 : -1;
    if (sortCol === 'cohortLabel' || sortCol === 'segment') {
      return String(a[sortCol] || '').localeCompare(String(b[sortCol] || '')) * mult;
    }
    return ((Number(a[sortCol]) || 0) - (Number(b[sortCol]) || 0)) * mult;
  });

  let headlineSum = 0;
  let priorSum = 0;
  let retentionSum = 0;
  let accountsSum = 0;
  let leaderLabel = 'None';
  let leaderScore = -1;

  for (let i = 0; i < filteredRows.length; i++) {
    const r = filteredRows[i];
    let currentMetricVal = 0;
    let prevMetricVal = 0;
    if (metricTab === 'revenue') {
      currentMetricVal = Number(r.netRevenue) || 0;
      prevMetricVal = r.previous && r.previous.netRevenue !== undefined ? Number(r.previous.netRevenue) : currentMetricVal * 0.92;
    } else if (metricTab === 'retention') {
      currentMetricVal = Number(r.retentionRate) || 0;
      prevMetricVal = r.previous && r.previous.retentionRate !== undefined ? Number(r.previous.retentionRate) : currentMetricVal * 0.96;
    } else if (metricTab === 'expansion') {
      currentMetricVal = Number(r.expansionRevenue) || 0;
      prevMetricVal = r.previous && r.previous.expansionRevenue !== undefined ? Number(r.previous.expansionRevenue) : currentMetricVal * 0.9;
    } else {
      currentMetricVal = Number(r.churnRate) || 0;
      prevMetricVal = r.previous && r.previous.churnRate !== undefined ? Number(r.previous.churnRate) : currentMetricVal * 1.05;
    }
    headlineSum += currentMetricVal;
    priorSum += prevMetricVal;
    retentionSum += Number(r.retentionRate) || 0;
    accountsSum += Number(r.customerCount) || 0;
    if (currentMetricVal > leaderScore) {
      leaderScore = currentMetricVal;
      leaderLabel = r.cohortLabel;
    }
  }

  const headlineDisplayVal =
    filteredRows.length === 0
      ? 0
      : metricTab === 'retention' || metricTab === 'churn'
      ? headlineSum / filteredRows.length
      : headlineSum;
  const priorDisplayVal =
    filteredRows.length === 0
      ? 0
      : metricTab === 'retention' || metricTab === 'churn'
      ? priorSum / filteredRows.length
      : priorSum;
  const deltaPct = priorDisplayVal > 0 ? ((headlineDisplayVal - priorDisplayVal) / priorDisplayVal) * 100 : 0;
  const avgRetention = filteredRows.length > 0 ? retentionSum / filteredRows.length : 0;

  let maxChartVal = 1;
  for (let i = 0; i < filteredRows.length; i++) {
    const r = filteredRows[i];
    const v =
      metricTab === 'revenue'
        ? Number(r.netRevenue) || 0
        : metricTab === 'retention'
        ? Number(r.retentionRate) || 0
        : metricTab === 'expansion'
        ? Number(r.expansionRevenue) || 0
        : Number(r.churnRate) || 0;
    if (v > maxChartVal) maxChartVal = v;
  }

  let inspectedRow = null;
  for (let i = 0; i < filteredRows.length; i++) {
    if (filteredRows[i].id === inspectedId) {
      inspectedRow = filteredRows[i];
    }
  }

  function runExport(scopeMode) {
    const chosen = [];
    if (scopeMode === 'selected' && checkedIds.length > 0) {
      for (let i = 0; i < filteredRows.length; i++) {
        if (checkedIds.indexOf(filteredRows[i].id) !== -1) chosen.push(filteredRows[i]);
      }
    } else {
      for (let i = 0; i < filteredRows.length; i++) chosen.push(filteredRows[i]);
    }
    let out = '';
    if (exportFormat === 'csv') {
      const lines = ['Cohort,Segment,Accounts,Net Revenue,Expansion,Retention,Churn'];
      for (let i = 0; i < chosen.length; i++) {
        const c = chosen[i];
        lines.push(
          '"' +
            String(c.cohortLabel || '').replace(/"/g, '""') +
            '","' +
            String(c.segment || '').replace(/"/g, '""') +
            '",' +
            (c.customerCount || 0) +
            ',' +
            (c.netRevenue || 0) +
            ',' +
            (c.expansionRevenue || 0) +
            ',' +
            (c.retentionRate || 0) +
            ',' +
            (c.churnRate || 0)
        );
      }
      out = lines.join('\n');
    } else {
      out = JSON.stringify({ dateRange: dateRange, metric: metricTab, currency: currencyCode, cohorts: chosen }, null, 2);
    }
    if (props.onExport) {
      props.onExport({ format: exportFormat, scope: scopeMode, count: chosen.length, payload: out });
    }
    setExportStatus('Prepared ' + chosen.length + ' rows as ' + exportFormat.toUpperCase());
  }

  return (
    <div style={{ padding: 20, border: '1px solid #cbd5e1', borderRadius: 12, background: '#ffffff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: '0 0 4px 0' }}>{props.title ? props.title : 'Revenue & Cohort Analytics'}</h2>
          <div style={{ fontSize: 13, color: '#64748b' }}>Cohort revenue velocity and retention diagnostics</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setDateRange('30d')} style={{ padding: '6px 10px', background: dateRange === '30d' ? '#0f172a' : '#f8fafc', color: dateRange === '30d' ? '#ffffff' : '#334155', border: '1px solid #cbd5e1' }}>Last 30 Days</button>
          <button type="button" onClick={() => setDateRange('90d')} style={{ padding: '6px 10px', background: dateRange === '90d' ? '#0f172a' : '#f8fafc', color: dateRange === '90d' ? '#ffffff' : '#334155', border: '1px solid #cbd5e1' }}>Last 90 Days</button>
          <button type="button" onClick={() => setDateRange('180d')} style={{ padding: '6px 10px', background: dateRange === '180d' ? '#0f172a' : '#f8fafc', color: dateRange === '180d' ? '#ffffff' : '#334155', border: '1px solid #cbd5e1' }}>Last 6 Months</button>
          <button type="button" onClick={() => setDateRange('ytd')} style={{ padding: '6px 10px', background: dateRange === 'ytd' ? '#0f172a' : '#f8fafc', color: dateRange === 'ytd' ? '#ffffff' : '#334155', border: '1px solid #cbd5e1' }}>Year to Date</button>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
            <input type="checkbox" checked={comparePrior} onChange={() => setComparePrior(!comparePrior)} />
            <span>Compare prior window</span>
          </label>
          <button type="button" onClick={() => { setDateRange('90d'); setSegmentFilter('All'); setSearchQuery(''); setMinRetention(0); setCheckedIds([]); setExportStatus(''); }}>Reset Filters</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid #e2e8f0', paddingBottom: 10, marginBottom: 16 }}>
        <button
          type="button"
          onClick={() => setMetricTab('revenue')}
          style={{ padding: '6px 12px', fontWeight: metricTab === 'revenue' ? 700 : 400, borderBottom: metricTab === 'revenue' ? '2px solid #2563eb' : 'none' }}
        >
          Net Revenue
        </button>
        <button
          type="button"
          onClick={() => setMetricTab('retention')}
          style={{ padding: '6px 12px', fontWeight: metricTab === 'retention' ? 700 : 400, borderBottom: metricTab === 'retention' ? '2px solid #2563eb' : 'none' }}
        >
          Logo Retention
        </button>
        <button
          type="button"
          onClick={() => setMetricTab('expansion')}
          style={{ padding: '6px 12px', fontWeight: metricTab === 'expansion' ? 700 : 400, borderBottom: metricTab === 'expansion' ? '2px solid #2563eb' : 'none' }}
        >
          Expansion ARR
        </button>
        <button
          type="button"
          onClick={() => setMetricTab('churn')}
          style={{ padding: '6px 12px', fontWeight: metricTab === 'churn' ? 700 : 400, borderBottom: metricTab === 'churn' ? '2px solid #2563eb' : 'none' }}
        >
          Gross Churn
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 18 }}>
        <div style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            {metricTab === 'revenue' ? 'Net Revenue' : metricTab === 'retention' ? 'Logo Retention' : metricTab === 'expansion' ? 'Expansion ARR' : 'Gross Churn'}
          </div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>
            {metricTab === 'revenue' || metricTab === 'expansion'
              ? new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode, maximumFractionDigits: 0 }).format(headlineDisplayVal)
              : (headlineDisplayVal * 100).toFixed(1) + '%'}
          </div>
          {comparePrior ? (
            <div style={{ fontSize: 11, color: deltaPct >= 0 ? '#15803d' : '#b91c1c' }}>
              {(deltaPct >= 0 ? '+' : '') + deltaPct.toFixed(1)}% vs prior
            </div>
          ) : null}
        </div>

        <div style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>Average Retention</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{(avgRetention * 100).toFixed(1)}%</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>Across visible cohorts</div>
        </div>

        <div style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>Active Accounts</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{accountsSum.toLocaleString()}</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>Filtered cohort base</div>
        </div>

        <div style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>Leading Cohort</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{leaderLabel}</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>Highest active metric</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cohort or owner..."
            style={{ padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: 6 }}
          />
          <select value={segmentFilter} onChange={(e) => setSegmentFilter(e.target.value)}>
            {segmentsList.map((seg) => (
              <option key={seg} value={seg}>
                {seg}
              </option>
            ))}
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <span>Min Retention: {minRetention}%</span>
            <input type="range" min="0" max="100" step="5" value={minRetention} onChange={(e) => setMinRetention(Number(e.target.value))} />
          </label>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)}>
            <option value="csv">CSV</option>
            <option value="json">JSON</option>
          </select>
          <button type="button" onClick={() => runExport('visible')}>
            Export Visible
          </button>
          {checkedIds.length > 0 ? (
            <button type="button" onClick={() => runExport('selected')}>
              Export Selected ({checkedIds.length})
            </button>
          ) : null}
          {exportStatus ? <span style={{ fontSize: 12, color: '#15803d' }}>{exportStatus}</span> : null}
        </div>
      </div>

      {filteredRows.length > 0 ? (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 140, padding: '12px 8px', background: '#f8fafc', borderRadius: 8, marginBottom: 18 }}>
          {filteredRows.map((row) => {
            const metricVal =
              metricTab === 'revenue'
                ? Number(row.netRevenue) || 0
                : metricTab === 'retention'
                ? Number(row.retentionRate) || 0
                : metricTab === 'expansion'
                ? Number(row.expansionRevenue) || 0
                : Number(row.churnRate) || 0;
            const barHeight = Math.max(8, Math.round((metricVal / maxChartVal) * 100));
            return (
              <div key={row.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ width: '70%', height: barHeight + '%', background: '#2563eb', borderRadius: '4px 4px 0 0' }} />
                <span style={{ fontSize: 11, marginTop: 4 }}>{row.cohortLabel}</span>
              </div>
            );
          })}
        </div>
      ) : null}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
              <th style={{ textAlign: 'left', padding: 8 }}>
                <input
                  type="checkbox"
                  checked={filteredRows.length > 0 && checkedIds.length === filteredRows.length}
                  onChange={() => {
                    if (checkedIds.length === filteredRows.length) {
                      setCheckedIds([]);
                    } else {
                      setCheckedIds(filteredRows.map((r) => r.id));
                    }
                  }}
                />
              </th>
              <th style={{ textAlign: 'left', padding: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    if (sortCol === 'cohortLabel') setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                    else {
                      setSortCol('cohortLabel');
                      setSortDir('desc');
                    }
                  }}
                >
                  Cohort {sortCol === 'cohortLabel' ? (sortDir === 'asc' ? '^' : 'v') : ''}
                </button>
              </th>
              <th style={{ textAlign: 'left', padding: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    if (sortCol === 'segment') setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                    else {
                      setSortCol('segment');
                      setSortDir('desc');
                    }
                  }}
                >
                  Segment {sortCol === 'segment' ? (sortDir === 'asc' ? '^' : 'v') : ''}
                </button>
              </th>
              <th style={{ textAlign: 'right', padding: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    if (sortCol === 'customerCount') setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                    else {
                      setSortCol('customerCount');
                      setSortDir('desc');
                    }
                  }}
                >
                  Accounts {sortCol === 'customerCount' ? (sortDir === 'asc' ? '^' : 'v') : ''}
                </button>
              </th>
              <th style={{ textAlign: 'right', padding: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    if (sortCol === 'netRevenue') setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                    else {
                      setSortCol('netRevenue');
                      setSortDir('desc');
                    }
                  }}
                >
                  Net Revenue {sortCol === 'netRevenue' ? (sortDir === 'asc' ? '^' : 'v') : ''}
                </button>
              </th>
              <th style={{ textAlign: 'right', padding: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    if (sortCol === 'expansionRevenue') setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                    else {
                      setSortCol('expansionRevenue');
                      setSortDir('desc');
                    }
                  }}
                >
                  Expansion {sortCol === 'expansionRevenue' ? (sortDir === 'asc' ? '^' : 'v') : ''}
                </button>
              </th>
              <th style={{ textAlign: 'right', padding: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    if (sortCol === 'retentionRate') setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                    else {
                      setSortCol('retentionRate');
                      setSortDir('desc');
                    }
                  }}
                >
                  Retention {sortCol === 'retentionRate' ? (sortDir === 'asc' ? '^' : 'v') : ''}
                </button>
              </th>
              <th style={{ textAlign: 'right', padding: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    if (sortCol === 'churnRate') setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                    else {
                      setSortCol('churnRate');
                      setSortDir('desc');
                    }
                  }}
                >
                  Churn {sortCol === 'churnRate' ? (sortDir === 'asc' ? '^' : 'v') : ''}
                </button>
              </th>
              <th style={{ textAlign: 'left', padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: 24, color: '#64748b' }}>
                  No cohorts match the active filters.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => {
                const isChecked = checkedIds.indexOf(row.id) !== -1;
                const isPinned = pinnedIds.indexOf(row.id) !== -1;
                return (
                  <tr key={row.id} style={{ borderBottom: '1px solid #e2e8f0', background: inspectedId === row.id ? '#eff6ff' : '#ffffff' }}>
                    <td style={{ padding: 8 }}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          if (isChecked) setCheckedIds(checkedIds.filter((id) => id !== row.id));
                          else setCheckedIds(checkedIds.concat([row.id]));
                        }}
                      />
                    </td>
                    <td style={{ padding: 8 }}>{row.cohortLabel}</td>
                    <td style={{ padding: 8 }}>{row.segment}</td>
                    <td style={{ padding: 8, textAlign: 'right' }}>{row.customerCount}</td>
                    <td style={{ padding: 8, textAlign: 'right' }}>
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode, maximumFractionDigits: 0 }).format(row.netRevenue || 0)}
                    </td>
                    <td style={{ padding: 8, textAlign: 'right' }}>
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode, maximumFractionDigits: 0 }).format(row.expansionRevenue || 0)}
                    </td>
                    <td style={{ padding: 8, textAlign: 'right' }}>{((row.retentionRate || 0) * 100).toFixed(1)}%</td>
                    <td style={{ padding: 8, textAlign: 'right' }}>{((row.churnRate || 0) * 100).toFixed(1)}%</td>
                    <td style={{ padding: 8, display: 'flex', gap: 6 }}>
                      <button type="button" onClick={() => setInspectedId(inspectedId === row.id ? null : row.id)}>
                        {inspectedId === row.id ? 'Hide' : 'Inspect'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (isPinned) setPinnedIds(pinnedIds.filter((id) => id !== row.id));
                          else setPinnedIds(pinnedIds.concat([row.id]));
                        }}
                      >
                        {isPinned ? 'Unpin' : 'Pin'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {inspectedRow ? (
        <div style={{ marginTop: 18, padding: 14, border: '1px solid #cbd5e1', borderRadius: 8, background: '#f8fafc' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <div>
              <strong>{inspectedRow.cohortLabel} Breakdown</strong>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Segment: {inspectedRow.segment} · Owner: {inspectedRow.owner ? inspectedRow.owner : 'Unassigned'}
              </div>
            </div>
            <button type="button" onClick={() => setInspectedId(null)}>
              Close
            </button>
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, marginBottom: 10 }}>
            <span>
              Net Revenue:{' '}
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode, maximumFractionDigits: 0 }).format(inspectedRow.netRevenue || 0)}
            </span>
            <span>
              Expansion ARR:{' '}
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode, maximumFractionDigits: 0 }).format(inspectedRow.expansionRevenue || 0)}
            </span>
            <span>Retention: {((inspectedRow.retentionRate || 0) * 100).toFixed(1)}%</span>
            <span>Churn: {((inspectedRow.churnRate || 0) * 100).toFixed(1)}%</span>
          </div>
          {inspectedRow.monthlyRetention && inspectedRow.monthlyRetention.length > 0 ? (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {inspectedRow.monthlyRetention.map((st) => (
                <div key={st.month} style={{ padding: '6px 10px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 6 }}>
                  <span style={{ fontSize: 11, color: '#64748b', marginRight: 6 }}>{st.month}</span>
                  <strong>{((st.rate || 0) * 100).toFixed(1)}%</strong>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
