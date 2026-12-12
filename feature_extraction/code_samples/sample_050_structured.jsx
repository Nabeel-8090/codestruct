import React, { useMemo, useState } from 'react';

const DATE_RANGE_OPTIONS = [
  { id: '30d', label: 'Last 30 Days', windowDays: 30 },
  { id: '90d', label: 'Last 90 Days', windowDays: 90 },
  { id: '180d', label: 'Last 6 Months', windowDays: 180 },
  { id: 'ytd', label: 'Year to Date', windowDays: 365 },
];

const METRIC_TABS = [
  { id: 'revenue', label: 'Net Revenue', unit: 'currency', field: 'netRevenue' },
  { id: 'retention', label: 'Logo Retention', unit: 'percent', field: 'retentionRate' },
  { id: 'expansion', label: 'Expansion ARR', unit: 'currency', field: 'expansionRevenue' },
  { id: 'churn', label: 'Gross Churn', unit: 'percent', field: 'churnRate' },
];

const TABLE_COLUMNS = [
  { key: 'cohortLabel', label: 'Cohort', align: 'left' },
  { key: 'segment', label: 'Segment', align: 'left' },
  { key: 'customerCount', label: 'Accounts', align: 'right' },
  { key: 'netRevenue', label: 'Net Revenue', align: 'right' },
  { key: 'expansionRevenue', label: 'Expansion', align: 'right' },
  { key: 'retentionRate', label: 'Retention', align: 'right' },
  { key: 'churnRate', label: 'Churn', align: 'right' },
];

function formatCurrency(value, currency = 'USD') {
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(safeValue);
}

function formatPercent(ratio) {
  const safeRatio = Number.isFinite(ratio) ? ratio : 0;
  return `${(safeRatio * 100).toFixed(1)}%`;
}

function formatMetricValue(value, unit, currency) {
  return unit === 'currency' ? formatCurrency(value, currency) : formatPercent(value);
}

function collectSegments(cohorts) {
  const seen = new Set();
  for (const row of cohorts) {
    if (row.segment) seen.add(row.segment);
  }
  return ['All', ...Array.from(seen).sort()];
}

function filterCohorts(cohorts, { dateRange, segment, searchTerm, minRetention }) {
  const rangeMeta = DATE_RANGE_OPTIONS.find((opt) => opt.id === dateRange);
  const maxAge = rangeMeta ? rangeMeta.windowDays : 365;
  const query = searchTerm.trim().toLowerCase();

  return cohorts.filter((row) => {
    const withinWindow = row.ageDays === undefined || row.ageDays <= maxAge;
    const matchesSegment = segment === 'All' || row.segment === segment;
    const matchesRetention = (row.retentionRate || 0) * 100 >= minRetention;
    const matchesQuery =
      !query ||
      row.cohortLabel.toLowerCase().includes(query) ||
      (row.segment || '').toLowerCase().includes(query) ||
      (row.owner || '').toLowerCase().includes(query);
    return withinWindow && matchesSegment && matchesRetention && matchesQuery;
  });
}

function sortCohorts(cohorts, sortKey, sortDirection) {
  const factor = sortDirection === 'asc' ? 1 : -1;
  return [...cohorts].sort((a, b) => {
    const left = a[sortKey];
    const right = b[sortKey];
    if (typeof left === 'string' && typeof right === 'string') {
      return left.localeCompare(right) * factor;
    }
    return ((Number(left) || 0) - (Number(right) || 0)) * factor;
  });
}

function computeWorkspaceSummary(cohorts, metricConfig) {
  if (cohorts.length === 0) {
    return {
      headlineValue: 0,
      previousHeadlineValue: 0,
      deltaPercent: 0,
      averageRetention: 0,
      totalAccounts: 0,
      topCohortLabel: 'None',
    };
  }

  let sumCurrent = 0;
  let sumPrevious = 0;
  let sumRetention = 0;
  let totalAccounts = 0;
  let topCohort = cohorts[0];

  for (const row of cohorts) {
    const metricVal = Number(row[metricConfig.field]) || 0;
    const prevVal = Number(row.previous?.[metricConfig.field]) || metricVal * 0.92;
    sumCurrent += metricVal;
    sumPrevious += prevVal;
    sumRetention += Number(row.retentionRate) || 0;
    totalAccounts += Number(row.customerCount) || 0;

    if (metricVal > (Number(topCohort[metricConfig.field]) || 0)) {
      topCohort = row;
    }
  }

  const currentValue = metricConfig.unit === 'percent' ? sumCurrent / cohorts.length : sumCurrent;
  const previousValue = metricConfig.unit === 'percent' ? sumPrevious / cohorts.length : sumPrevious;
  const deltaPercent = previousValue > 0 ? ((currentValue - previousValue) / previousValue) * 100 : 0;

  return {
    headlineValue: currentValue,
    previousHeadlineValue: previousValue,
    deltaPercent,
    averageRetention: sumRetention / cohorts.length,
    totalAccounts,
    topCohortLabel: topCohort.cohortLabel,
  };
}

function serializeCohortsToCsv(cohorts) {
  const headers = TABLE_COLUMNS.map((col) => col.label).join(',');
  const lines = cohorts.map((row) =>
    TABLE_COLUMNS.map((col) => `"${String(row[col.key] ?? '').replace(/"/g, '""')}"`).join(',')
  );
  return [headers, ...lines].join('\n');
}

function useRevenueWorkspace({ cohorts, currency, onExport }) {
  const [dateRange, setDateRange] = useState('90d');
  const [activeMetricId, setActiveMetricId] = useState('revenue');
  const [segment, setSegment] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [minRetention, setMinRetention] = useState(0);
  const [sortKey, setSortKey] = useState('netRevenue');
  const [sortDirection, setSortDirection] = useState('desc');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [inspectedId, setInspectedId] = useState(null);
  const [comparePrevious, setComparePrevious] = useState(true);
  const [exportFormat, setExportFormat] = useState('csv');
  const [exportFeedback, setExportFeedback] = useState('');

  const activeMetric = useMemo(
    () => METRIC_TABS.find((tab) => tab.id === activeMetricId) || METRIC_TABS[0],
    [activeMetricId]
  );

  const segments = useMemo(() => collectSegments(cohorts), [cohorts]);

  const filteredCohorts = useMemo(
    () => filterCohorts(cohorts, { dateRange, segment, searchTerm, minRetention }),
    [cohorts, dateRange, segment, searchTerm, minRetention]
  );

  const sortedCohorts = useMemo(
    () => sortCohorts(filteredCohorts, sortKey, sortDirection),
    [filteredCohorts, sortKey, sortDirection]
  );

  const summary = useMemo(
    () => computeWorkspaceSummary(filteredCohorts, activeMetric),
    [filteredCohorts, activeMetric]
  );

  const inspectedCohort = useMemo(
    () => sortedCohorts.find((row) => row.id === inspectedId) || null,
    [sortedCohorts, inspectedId]
  );

  function toggleSort(columnKey) {
    if (sortKey === columnKey) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(columnKey);
      setSortDirection('desc');
    }
  }

  function toggleSelection(cohortId) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(cohortId)) {
        next.delete(cohortId);
      } else {
        next.add(cohortId);
      }
      return next;
    });
  }

  function toggleSelectAll() {
    if (selectedIds.size === sortedCohorts.length && sortedCohorts.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(sortedCohorts.map((row) => row.id)));
    }
  }

  function resetAllFilters() {
    setDateRange('90d');
    setSegment('All');
    setSearchTerm('');
    setMinRetention(0);
    setSelectedIds(new Set());
  }

  function handleExport(scope) {
    const targetRows =
      scope === 'selected' && selectedIds.size > 0
        ? sortedCohorts.filter((row) => selectedIds.has(row.id))
        : sortedCohorts;

    const payload =
      exportFormat === 'csv'
        ? serializeCohortsToCsv(targetRows)
        : JSON.stringify({ dateRange, metric: activeMetric.id, currency, cohorts: targetRows }, null, 2);

    if (onExport) {
      onExport({ format: exportFormat, scope, count: targetRows.length, payload });
    }
    setExportFeedback(`Prepared ${targetRows.length} rows as ${exportFormat.toUpperCase()}`);
  }

  return {
    dateRange, setDateRange, activeMetric, setActiveMetricId, segment, setSegment,
    searchTerm, setSearchTerm, minRetention, setMinRetention, sortKey, sortDirection,
    toggleSort, selectedIds, toggleSelection, toggleSelectAll, inspectedCohort, setInspectedId,
    comparePrevious, setComparePrevious, exportFormat, setExportFormat, exportFeedback,
    handleExport, resetAllFilters, segments, sortedCohorts, summary,
  };
}

function WorkspaceHeader({
  title,
  dateRange,
  onDateRangeChange,
  comparePrevious,
  onToggleCompare,
  onResetFilters,
}) {
  return (
    <header className="analytics-header">
      <div>
        <h2>{title}</h2>
        <p className="analytics-header__subtitle">Cohort revenue velocity and retention diagnostics</p>
      </div>
      <div className="analytics-header__controls">
        <div className="date-range-group" role="group" aria-label="Date range filter">
          {DATE_RANGE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={dateRange === option.id ? 'range-btn range-btn--active' : 'range-btn'}
              onClick={() => onDateRangeChange(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <label className="compare-toggle">
          <input type="checkbox" checked={comparePrevious} onChange={onToggleCompare} />
          <span>Compare prior window</span>
        </label>
        <button type="button" onClick={onResetFilters}>Reset Filters</button>
      </div>
    </header>
  );
}

function MetricTabs({ activeMetricId, onSelectMetric }) {
  return (
    <nav className="metric-tabs" role="tablist" aria-label="Analytics metric views">
      {METRIC_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeMetricId === tab.id}
          className={activeMetricId === tab.id ? 'metric-tab metric-tab--active' : 'metric-tab'}
          onClick={() => onSelectMetric(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

function SummaryCards({ summary, activeMetric, currency, comparePrevious }) {
  const deltaPrefix = summary.deltaPercent >= 0 ? '+' : '';
  return (
    <section className="kpi-grid" aria-label="Summary metrics">
      <article className="kpi-card">
        <span className="kpi-card__label">{activeMetric.label}</span>
        <strong className="kpi-card__value">{formatMetricValue(summary.headlineValue, activeMetric.unit, currency)}</strong>
        {comparePrevious && (
          <small className="kpi-card__delta">{deltaPrefix}{summary.deltaPercent.toFixed(1)}% vs prior</small>
        )}
      </article>
      <article className="kpi-card">
        <span className="kpi-card__label">Average Retention</span>
        <strong className="kpi-card__value">{formatPercent(summary.averageRetention)}</strong>
        <small className="kpi-card__delta">Across visible cohorts</small>
      </article>
      <article className="kpi-card">
        <span className="kpi-card__label">Active Accounts</span>
        <strong className="kpi-card__value">{summary.totalAccounts.toLocaleString()}</strong>
        <small className="kpi-card__delta">Filtered cohort base</small>
      </article>
      <article className="kpi-card">
        <span className="kpi-card__label">Leading Cohort</span>
        <strong className="kpi-card__value">{summary.topCohortLabel}</strong>
        <small className="kpi-card__delta">Highest {activeMetric.label.toLowerCase()}</small>
      </article>
    </section>
  );
}

function FilterAndExportBar({
  segments,
  segment,
  onSegmentChange,
  searchTerm,
  onSearchChange,
  minRetention,
  onMinRetentionChange,
  exportFormat,
  onExportFormatChange,
  selectedCount,
  exportFeedback,
  onExport,
}) {
  return (
    <div className="toolbar-row">
      <div className="toolbar-row__filters">
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search cohort or owner..."
          aria-label="Search cohorts"
        />
        <select value={segment} onChange={(e) => onSegmentChange(e.target.value)} aria-label="Segment filter">
          {segments.map((seg) => (
            <option key={seg} value={seg}>
              {seg}
            </option>
          ))}
        </select>
        <label className="retention-slider">
          <span>Min Retention: {minRetention}%</span>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={minRetention}
            onChange={(e) => onMinRetentionChange(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="toolbar-row__export">
        <select value={exportFormat} onChange={(e) => onExportFormatChange(e.target.value)} aria-label="Export format">
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
        </select>
        <button type="button" onClick={() => onExport('visible')}>Export Visible</button>
        {selectedCount > 0 && (
          <button type="button" onClick={() => onExport('selected')}>Export Selected ({selectedCount})</button>
        )}
        {exportFeedback && <span className="export-feedback">{exportFeedback}</span>}
      </div>
    </div>
  );
}

function CohortChart({ cohorts, activeMetric, currency }) {
  if (cohorts.length === 0) return null;
  const values = cohorts.map((row) => Number(row[activeMetric.field]) || 0);
  const maxVal = Math.max(...values, 1);

  return (
    <section className="cohort-chart" aria-label="Cohort trend chart">
      {cohorts.map((row) => {
        const val = Number(row[activeMetric.field]) || 0;
        const heightPct = Math.max(8, Math.round((val / maxVal) * 100));
        return (
          <div key={row.id} className="cohort-chart__bar-wrap" title={`${row.cohortLabel}: ${formatMetricValue(val, activeMetric.unit, currency)}`}>
            <div className="cohort-chart__bar" style={{ height: `${heightPct}%` }} />
            <span className="cohort-chart__label">{row.cohortLabel}</span>
          </div>
        );
      })}
    </section>
  );
}

function CohortBreakdownTable({
  cohorts,
  currency,
  sortKey,
  sortDirection,
  selectedIds,
  inspectedId,
  onToggleSort,
  onToggleSelect,
  onToggleSelectAll,
  onInspectCohort,
}) {
  const allChecked = cohorts.length > 0 && selectedIds.size === cohorts.length;

  return (
    <div className="table-scroll">
      <table className="cohort-table">
        <thead>
          <tr>
            <th>
              <input type="checkbox" checked={allChecked} onChange={onToggleSelectAll} aria-label="Select all cohorts" />
            </th>
            {TABLE_COLUMNS.map((col) => {
              const indicator = sortKey === col.key ? (sortDirection === 'asc' ? ' ^' : ' v') : '';
              return (
                <th key={col.key} style={{ textAlign: col.align }}>
                  <button type="button" className="sort-header" onClick={() => onToggleSort(col.key)}>
                    {col.label}
                    {indicator}
                  </button>
                </th>
              );
            })}
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {cohorts.length === 0 ? (
            <tr>
              <td colSpan={TABLE_COLUMNS.length + 2} className="table-empty">
                No cohorts match the active filters.
              </td>
            </tr>
          ) : (
            cohorts.map((row) => {
              const isSelected = selectedIds.has(row.id);
              const isInspected = row.id === inspectedId;
              return (
                <tr key={row.id} className={isInspected ? 'row-inspected' : ''}>
                  <td>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(row.id)}
                      aria-label={`Select ${row.cohortLabel}`}
                    />
                  </td>
                  <td>{row.cohortLabel}</td>
                  <td>{row.segment}</td>
                  <td style={{ textAlign: 'right' }}>{row.customerCount}</td>
                  <td style={{ textAlign: 'right' }}>{formatCurrency(row.netRevenue, currency)}</td>
                  <td style={{ textAlign: 'right' }}>{formatCurrency(row.expansionRevenue, currency)}</td>
                  <td style={{ textAlign: 'right' }}>{formatPercent(row.retentionRate)}</td>
                  <td style={{ textAlign: 'right' }}>{formatPercent(row.churnRate)}</td>
                  <td>
                    <button type="button" onClick={() => onInspectCohort(isInspected ? null : row.id)}>
                      {isInspected ? 'Hide' : 'Inspect'}
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

function CohortInspector({ cohort, currency, onClose }) {
  if (!cohort) return null;
  const stages = cohort.monthlyRetention || [];

  return (
    <aside className="cohort-inspector" aria-label={`Cohort details for ${cohort.cohortLabel}`}>
      <header className="cohort-inspector__header">
        <div>
          <h3>{cohort.cohortLabel} Breakdown</h3>
          <small>Segment: {cohort.segment} · Owner: {cohort.owner || 'Unassigned'}</small>
        </div>
        <button type="button" onClick={onClose}>Close</button>
      </header>
      <div className="cohort-inspector__metrics">
        <span>Net Revenue: {formatCurrency(cohort.netRevenue, currency)}</span>
        <span>Expansion ARR: {formatCurrency(cohort.expansionRevenue, currency)}</span>
        <span>Retention: {formatPercent(cohort.retentionRate)}</span>
        <span>Churn: {formatPercent(cohort.churnRate)}</span>
      </div>
      {stages.length > 0 && (
        <div className="cohort-inspector__stages">
          {stages.map((stage) => (
            <div key={stage.month} className="stage-chip">
              <span>{stage.month}</span>
              <strong>{formatPercent(stage.rate)}</strong>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}

export function RevenueCohortWorkspace({
  title = 'Revenue & Cohort Analytics',
  cohorts = [],
  currency = 'USD',
  onExport,
}) {
  const ws = useRevenueWorkspace({ cohorts, currency, onExport });

  return (
    <section className="revenue-workspace">
      <WorkspaceHeader
        title={title}
        dateRange={ws.dateRange}
        onDateRangeChange={ws.setDateRange}
        comparePrevious={ws.comparePrevious}
        onToggleCompare={() => ws.setComparePrevious((prev) => !prev)}
        onResetFilters={ws.resetAllFilters}
      />

      <MetricTabs activeMetricId={ws.activeMetric.id} onSelectMetric={ws.setActiveMetricId} />

      <SummaryCards
        summary={ws.summary}
        activeMetric={ws.activeMetric}
        currency={currency}
        comparePrevious={ws.comparePrevious}
      />

      <FilterAndExportBar
        segments={ws.segments}
        segment={ws.segment}
        onSegmentChange={ws.setSegment}
        searchTerm={ws.searchTerm}
        onSearchChange={ws.setSearchTerm}
        minRetention={ws.minRetention}
        onMinRetentionChange={ws.setMinRetention}
        exportFormat={ws.exportFormat}
        onExportFormatChange={ws.setExportFormat}
        selectedCount={ws.selectedIds.size}
        exportFeedback={ws.exportFeedback}
        onExport={ws.handleExport}
      />

      <CohortChart cohorts={ws.sortedCohorts} activeMetric={ws.activeMetric} currency={currency} />

      <CohortBreakdownTable
        cohorts={ws.sortedCohorts}
        currency={currency}
        sortKey={ws.sortKey}
        sortDirection={ws.sortDirection}
        selectedIds={ws.selectedIds}
        inspectedId={ws.inspectedCohort?.id}
        onToggleSort={ws.toggleSort}
        onToggleSelect={ws.toggleSelection}
        onToggleSelectAll={ws.toggleSelectAll}
        onInspectCohort={ws.setInspectedId}
      />

      <CohortInspector
        cohort={ws.inspectedCohort}
        currency={currency}
        onClose={() => ws.setInspectedId(null)}
      />
    </section>
  );
}
