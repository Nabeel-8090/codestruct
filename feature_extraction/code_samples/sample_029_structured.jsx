import React, { useMemo, useState } from 'react';

const PERIOD_OPTIONS = [
  { id: '7d', label: 'Last 7 days', prevLabel: 'prev 7d' },
  { id: '30d', label: 'Last 30 days', prevLabel: 'prev 30d' },
  { id: '90d', label: 'Last 90 days', prevLabel: 'prev 90d' },
];

const CATEGORY_OPTIONS = ['all', 'revenue', 'growth', 'engagement'];

const FORMATTERS = {
  currency: (val) => `$${Number(val).toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
  percent: (val) => `${Number(val).toFixed(1)}%`,
  duration: (val) => `${Math.floor(val / 60)}m ${Math.round(val % 60)}s`,
  number: (val) => Number(val).toLocaleString('en-US'),
};

function formatMetricValue(value, format = 'number') {
  const formatter = FORMATTERS[format] || FORMATTERS.number;
  return formatter(value ?? 0);
}

function computeDeltaStats(current, previous, higherIsBetter = true) {
  if (!previous) {
    return { pctChange: 0, direction: 'flat', isFavorable: true };
  }
  const rawPct = ((current - previous) / Math.abs(previous)) * 100;
  const rounded = Math.round(rawPct * 10) / 10;
  if (Math.abs(rounded) < 0.1) {
    return { pctChange: 0, direction: 'flat', isFavorable: true };
  }
  const direction = rounded > 0 ? 'up' : 'down';
  const isFavorable = higherIsBetter ? rounded > 0 : rounded < 0;
  return { pctChange: rounded, direction, isFavorable };
}

function buildSparklineGeometry(series, width = 160, height = 44, padding = 4) {
  if (!series || series.length === 0) {
    return { linePoints: '', areaPoints: '', nodes: [], peakIndex: -1 };
  }
  const minVal = Math.min(...series);
  const maxVal = Math.max(...series);
  const span = maxVal - minVal || 1;
  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;
  const stepX = series.length > 1 ? usableWidth / (series.length - 1) : 0;

  let peakIndex = 0;
  const nodes = series.map((value, idx) => {
    if (value > series[peakIndex]) peakIndex = idx;
    const x = padding + idx * stepX;
    const y = padding + usableHeight - ((value - minVal) / span) * usableHeight;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), value };
  });

  const linePoints = nodes.map((pt) => `${pt.x},${pt.y}`).join(' ');
  const firstX = nodes[0].x;
  const lastX = nodes[nodes.length - 1].x;
  const baselineY = height - padding;
  const areaPoints = `${firstX},${baselineY} ${linePoints} ${lastX},${baselineY}`;

  return { linePoints, areaPoints, nodes, peakIndex };
}

function useKpiDashboardState(metrics, initialPeriod = '30d') {
  const [period, setPeriod] = useState(initialPeriod);
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [searchQuery, setSearchQuery] = useState('');
  const [pinnedIds, setPinnedIds] = useState([]);

  const visibleMetrics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const enriched = metrics
      .filter((item) => category === 'all' || item.category === category)
      .filter((item) => !query || item.title.toLowerCase().includes(query))
      .map((item) => {
        const periodData = item.periods?.[period] || { current: 0, previous: 0, series: [] };
        const delta = computeDeltaStats(periodData.current, periodData.previous, item.higherIsBetter);
        return { ...item, periodData, delta, isPinned: pinnedIds.includes(item.id) };
      });

    enriched.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (sortBy === 'delta_desc') return b.delta.pctChange - a.delta.pctChange;
      if (sortBy === 'value_desc') return b.periodData.current - a.periodData.current;
      return 0;
    });
    return enriched;
  }, [metrics, period, category, sortBy, searchQuery, pinnedIds]);

  const summary = useMemo(() => {
    const favorableCount = visibleMetrics.filter((m) => m.delta.isFavorable).length;
    const total = visibleMetrics.length;
    const avgDelta = total
      ? Math.round((visibleMetrics.reduce((acc, m) => acc + m.delta.pctChange, 0) / total) * 10) / 10
      : 0;
    return { total, favorableCount, avgDelta };
  }, [visibleMetrics]);

  const togglePin = (id) => {
    setPinnedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return {
    period,
    setPeriod,
    category,
    setCategory,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
    visibleMetrics,
    summary,
    togglePin,
  };
}

function DashboardToolbar({
  period,
  category,
  sortBy,
  searchQuery,
  onPeriodChange,
  onCategoryChange,
  onSortChange,
  onSearchChange,
}) {
  return (
    <div className="kpi-toolbar">
      <div className="period-tabs" role="tablist" aria-label="Comparison period">
        {PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={period === opt.id}
            className={`period-tab ${period === opt.id ? 'period-tab-active' : ''}`}
            onClick={() => onPeriodChange(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div className="filter-controls">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter KPIs..."
          className="kpi-search-input"
          aria-label="Filter KPIs"
        />
        <select value={category} onChange={(e) => onCategoryChange(e.target.value)} aria-label="Category">
          {CATEGORY_OPTIONS.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <select value={sortBy} onChange={(e) => onSortChange(e.target.value)} aria-label="Sort order">
          <option value="default">Default order</option>
          <option value="delta_desc">Highest delta</option>
          <option value="value_desc">Highest value</option>
        </select>
      </div>
    </div>
  );
}

function TrendDeltaPill({ delta }) {
  const arrow = delta.direction === 'up' ? '▲' : delta.direction === 'down' ? '▼' : '•';
  const tone = delta.direction === 'flat' ? 'delta-neutral' : delta.isFavorable ? 'delta-positive' : 'delta-negative';
  const sign = delta.pctChange > 0 ? '+' : '';

  return (
    <span className={`trend-delta-pill ${tone}`}>
      {arrow} {sign}{delta.pctChange}%
    </span>
  );
}

function InlineSparkline({ series, format, isFavorable }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const { linePoints, areaPoints, nodes, peakIndex } = useMemo(
    () => buildSparklineGeometry(series),
    [series],
  );

  if (nodes.length === 0) {
    return <div className="sparkline-empty">No trend points</div>;
  }

  const strokeColor = isFavorable ? '#0f766e' : '#b91c1c';
  const fillColor = isFavorable ? 'rgba(15, 118, 110, 0.14)' : 'rgba(185, 28, 28, 0.14)';
  const activeNode = hoveredIdx !== null ? nodes[hoveredIdx] : nodes[nodes.length - 1];

  return (
    <div className="sparkline-wrapper">
      <svg viewBox="0 0 160 44" className="sparkline-svg" role="img" aria-label="Metric trend sparkline">
        <polygon points={areaPoints} fill={fillColor} />
        <polyline points={linePoints} fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
        {peakIndex >= 0 && (
          <circle cx={nodes[peakIndex].x} cy={nodes[peakIndex].y} r="2.5" fill={strokeColor} />
        )}
        {nodes.map((node, idx) => (
          <circle
            key={idx}
            cx={node.x}
            cy={node.y}
            r="5"
            fill="transparent"
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          />
        ))}
      </svg>
      <span className="sparkline-readout">
        {hoveredIdx !== null ? `Pt ${hoveredIdx + 1}: ` : 'Latest: '}
        {formatMetricValue(activeNode.value, format)}
      </span>
    </div>
  );
}

function KpiMetricCard({ metric, prevPeriodLabel, onTogglePin, onSelectMetric }) {
  const { id, title, category, format, targetValue, periodData, delta, isPinned } = metric;
  const targetRatio = targetValue ? Math.min(100, Math.round((periodData.current / targetValue) * 100)) : null;

  return (
    <article className={`kpi-card ${isPinned ? 'kpi-card-pinned' : ''}`}>
      <header className="kpi-card-header">
        <div>
          <span className="kpi-category-tag">{category}</span>
          <h3 className="kpi-title">
            <button type="button" className="kpi-title-btn" onClick={() => onSelectMetric(metric)}>
              {title}
            </button>
          </h3>
        </div>
        <button
          type="button"
          className="pin-btn"
          aria-pressed={isPinned}
          onClick={() => onTogglePin(id)}
        >
          {isPinned ? 'Pinned' : 'Pin'}
        </button>
      </header>

      <div className="kpi-value-row">
        <strong className="kpi-current-value">{formatMetricValue(periodData.current, format)}</strong>
        <TrendDeltaPill delta={delta} />
      </div>

      <p className="kpi-previous-row">
        vs {formatMetricValue(periodData.previous, format)} ({prevPeriodLabel})
      </p>

      <InlineSparkline series={periodData.series} format={format} isFavorable={delta.isFavorable} />

      {targetRatio !== null && (
        <div className="kpi-target-block">
          <div className="kpi-target-labels">
            <span>Target: {formatMetricValue(targetValue, format)}</span>
            <span>{targetRatio}%</span>
          </div>
          <div className="kpi-target-track">
            <div className="kpi-target-fill" style={{ width: `${targetRatio}%` }} />
          </div>
        </div>
      )}
    </article>
  );
}

export default function KpiAnalyticsGrid({
  metrics = [],
  initialPeriod = '30d',
  onSelectMetric = () => {},
}) {
  const dashboard = useKpiDashboardState(metrics, initialPeriod);
  const currentPeriodMeta = PERIOD_OPTIONS.find((p) => p.id === dashboard.period) || PERIOD_OPTIONS[1];

  return (
    <section className="kpi-dashboard" aria-label="KPI analytics">
      <div className="kpi-summary-strip">
        <span>Showing {dashboard.summary.total} metrics</span>
        <span>On-track deltas: {dashboard.summary.favorableCount}/{dashboard.summary.total}</span>
        <span>Mean delta: {dashboard.summary.avgDelta > 0 ? '+' : ''}{dashboard.summary.avgDelta}%</span>
      </div>

      <DashboardToolbar
        period={dashboard.period}
        category={dashboard.category}
        sortBy={dashboard.sortBy}
        searchQuery={dashboard.searchQuery}
        onPeriodChange={dashboard.setPeriod}
        onCategoryChange={dashboard.setCategory}
        onSortChange={dashboard.setSortBy}
        onSearchChange={dashboard.setSearchQuery}
      />

      {dashboard.visibleMetrics.length === 0 ? (
        <p className="kpi-empty-state">No KPIs match the active filter criteria.</p>
      ) : (
        <div className="kpi-cards-grid">
          {dashboard.visibleMetrics.map((metric) => (
            <KpiMetricCard
              key={metric.id}
              metric={metric}
              prevPeriodLabel={currentPeriodMeta.prevLabel}
              onTogglePin={dashboard.togglePin}
              onSelectMetric={onSelectMetric}
            />
          ))}
        </div>
      )}
    </section>
  );
}
