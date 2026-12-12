import React, { useState } from 'react';

export default function KpiAnalyticsGrid(props) {
  const [period, setPeriod] = useState(props.initialPeriod || '30d');
  const [category, setCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState('default');
  const [query, setQuery] = useState('');
  const [pinned, setPinned] = useState([]);
  const [hoverPoints, setHoverPoints] = useState({});
  const [selectedId, setSelectedId] = useState(null);

  const rawMetrics = props.metrics || [];
  const filtered = [];
  for (let i = 0; i < rawMetrics.length; i++) {
    const item = rawMetrics[i];
    if (category !== 'all' && item.category !== category) continue;
    if (query.trim() && item.title.toLowerCase().indexOf(query.trim().toLowerCase()) === -1) continue;
    const pData = item.periods && item.periods[period] ? item.periods[period] : { current: 0, previous: 0, series: [] };
    const deltaVal = pData.previous ? Math.round((((pData.current - pData.previous) / Math.abs(pData.previous)) * 100) * 10) / 10 : 0;
    const ok = Math.abs(deltaVal) < 0.1 ? true : item.higherIsBetter !== false ? deltaVal > 0 : deltaVal < 0;
    filtered.push({
      id: item.id,
      title: item.title,
      category: item.category,
      format: item.format,
      higherIsBetter: item.higherIsBetter !== false,
      targetValue: item.targetValue,
      current: pData.current,
      previous: pData.previous,
      series: pData.series || [],
      deltaVal,
      ok,
      isPinned: pinned.indexOf(item.id) !== -1,
      raw: item,
    });
  }

  filtered.sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    if (sortOrder === 'delta_desc') return b.deltaVal - a.deltaVal;
    if (sortOrder === 'value_desc') return b.current - a.current;
    return 0;
  });

  let okCount = 0;
  let deltaSum = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i].ok) okCount++;
    deltaSum += filtered[i].deltaVal;
  }
  const meanDelta = filtered.length ? Math.round((deltaSum / filtered.length) * 10) / 10 : 0;

  return (
    <div className="kpi-dashboard">
      <div className="kpi-summary-strip">
        <span>Showing {filtered.length} metrics</span>
        <span>On-track deltas: {okCount}/{filtered.length}</span>
        <span>Mean delta: {meanDelta > 0 ? '+' : ''}{meanDelta}%</span>
      </div>

      <div className="kpi-toolbar">
        <div className="period-tabs" role="tablist">
          <button
            type="button"
            className={period === '7d' ? 'period-tab period-tab-active' : 'period-tab'}
            onClick={() => { setPeriod('7d'); setHoverPoints({}); }}
          >
            Last 7 days
          </button>
          <button
            type="button"
            className={period === '30d' ? 'period-tab period-tab-active' : 'period-tab'}
            onClick={() => { setPeriod('30d'); setHoverPoints({}); }}
          >
            Last 30 days
          </button>
          <button
            type="button"
            className={period === '90d' ? 'period-tab period-tab-active' : 'period-tab'}
            onClick={() => { setPeriod('90d'); setHoverPoints({}); }}
          >
            Last 90 days
          </button>
        </div>

        <div className="filter-controls">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter KPIs..."
            className="kpi-search-input"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">all</option>
            <option value="revenue">revenue</option>
            <option value="growth">growth</option>
            <option value="engagement">engagement</option>
          </select>
          <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
            <option value="default">Default order</option>
            <option value="delta_desc">Highest delta</option>
            <option value="value_desc">Highest value</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="kpi-empty-state">No KPIs match the active filter criteria.</p>
      ) : (
        <div className="kpi-cards-grid">
          {filtered.map((card) => {
            const series = card.series;
            let minV = series.length ? series[0] : 0;
            let maxV = series.length ? series[0] : 0;
            let peakIdx = 0;
            for (let k = 1; k < series.length; k++) {
              if (series[k] < minV) minV = series[k];
              if (series[k] > maxV) {
                maxV = series[k];
                peakIdx = k;
              }
            }
            const span = maxV - minV || 1;
            const pts = [];
            for (let k = 0; k < series.length; k++) {
              const x = series.length > 1 ? 4 + k * (152 / (series.length - 1)) : 4;
              const y = 4 + 36 - ((series[k] - minV) / span) * 36;
              pts.push({ x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), val: series[k] });
            }
            const lineStr = pts.map((p) => `${p.x},${p.y}`).join(' ');
            const areaStr = pts.length ? `${pts[0].x},40 ${lineStr} ${pts[pts.length - 1].x},40` : '';
            const activeHover = hoverPoints[card.id] !== undefined ? hoverPoints[card.id] : null;
            const readoutVal = pts.length
              ? (activeHover !== null && pts[activeHover] ? pts[activeHover].val : pts[pts.length - 1].val)
              : 0;

            return (
              <div
                key={card.id}
                className={
                  card.isPinned
                    ? selectedId === card.id ? 'kpi-card kpi-card-pinned kpi-card-selected' : 'kpi-card kpi-card-pinned'
                    : selectedId === card.id ? 'kpi-card kpi-card-selected' : 'kpi-card'
                }
              >
                <div className="kpi-card-header">
                  <div>
                    <span className="kpi-category-tag">{card.category}</span>
                    <h3 className="kpi-title">
                      <button
                        type="button"
                        className="kpi-title-btn"
                        onClick={() => {
                          setSelectedId(card.id);
                          if (props.onSelectMetric) props.onSelectMetric(card.raw);
                        }}
                      >
                        {card.title}
                      </button>
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="pin-btn"
                    onClick={() => {
                      if (pinned.indexOf(card.id) !== -1) {
                        setPinned(pinned.filter((x) => x !== card.id));
                      } else {
                        setPinned([...pinned, card.id]);
                      }
                    }}
                  >
                    {card.isPinned ? 'Pinned' : 'Pin'}
                  </button>
                </div>

                <div className="kpi-value-row">
                  <strong className="kpi-current-value">
                    {card.format === 'currency'
                      ? `$${Number(card.current).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                      : card.format === 'percent'
                        ? `${Number(card.current).toFixed(1)}%`
                        : card.format === 'duration'
                          ? `${Math.floor(card.current / 60)}m ${Math.round(card.current % 60)}s`
                          : Number(card.current).toLocaleString('en-US')}
                  </strong>
                  <span
                    className={
                      Math.abs(card.deltaVal) < 0.1
                        ? 'trend-delta-pill delta-neutral'
                        : card.ok
                          ? 'trend-delta-pill delta-positive'
                          : 'trend-delta-pill delta-negative'
                    }
                  >
                    {Math.abs(card.deltaVal) < 0.1 ? '•' : card.deltaVal > 0 ? '▲' : '▼'}{' '}
                    {card.deltaVal > 0 ? '+' : ''}{card.deltaVal}%
                  </span>
                </div>

                <p className="kpi-previous-row">
                  vs{' '}
                  {card.format === 'currency'
                    ? `$${Number(card.previous).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                    : card.format === 'percent'
                      ? `${Number(card.previous).toFixed(1)}%`
                      : card.format === 'duration'
                        ? `${Math.floor(card.previous / 60)}m ${Math.round(card.previous % 60)}s`
                        : Number(card.previous).toLocaleString('en-US')}{' '}
                  ({period === '7d' ? 'prev 7d' : period === '90d' ? 'prev 90d' : 'prev 30d'})
                </p>

                {pts.length === 0 ? (
                  <div className="sparkline-empty">No trend points</div>
                ) : (
                  <div className="sparkline-wrapper">
                    <svg viewBox="0 0 160 44" className="sparkline-svg">
                      <polygon points={areaStr} fill={card.ok ? 'rgba(15, 118, 110, 0.14)' : 'rgba(185, 28, 28, 0.14)'} />
                      <polyline points={lineStr} fill="none" stroke={card.ok ? '#0f766e' : '#b91c1c'} strokeWidth="2" />
                      <circle cx={pts[peakIdx].x} cy={pts[peakIdx].y} r="2.5" fill={card.ok ? '#0f766e' : '#b91c1c'} />
                      {pts.map((pt, idx) => (
                        <circle
                          key={idx}
                          cx={pt.x}
                          cy={pt.y}
                          r="5"
                          fill="transparent"
                          onMouseEnter={() => setHoverPoints({ ...hoverPoints, [card.id]: idx })}
                          onMouseLeave={() => setHoverPoints({ ...hoverPoints, [card.id]: null })}
                        />
                      ))}
                    </svg>
                    <span className="sparkline-readout">
                      {activeHover !== null ? `Pt ${activeHover + 1}: ` : 'Latest: '}
                      {card.format === 'currency'
                        ? `$${Number(readoutVal).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                        : card.format === 'percent'
                          ? `${Number(readoutVal).toFixed(1)}%`
                          : card.format === 'duration'
                            ? `${Math.floor(readoutVal / 60)}m ${Math.round(readoutVal % 60)}s`
                            : Number(readoutVal).toLocaleString('en-US')}
                    </span>
                  </div>
                )}

                {card.targetValue ? (
                  <div className="kpi-target-block">
                    <div className="kpi-target-labels">
                      <span>
                        Target:{' '}
                        {card.format === 'currency'
                          ? `$${Number(card.targetValue).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                          : card.format === 'percent'
                            ? `${Number(card.targetValue).toFixed(1)}%`
                            : card.format === 'duration'
                              ? `${Math.floor(card.targetValue / 60)}m ${Math.round(card.targetValue % 60)}s`
                              : Number(card.targetValue).toLocaleString('en-US')}
                      </span>
                      <span>{Math.min(100, Math.round((card.current / card.targetValue) * 100))}%</span>
                    </div>
                    <div className="kpi-target-track">
                      <div
                        className="kpi-target-fill"
                        style={{ width: `${Math.min(100, Math.round((card.current / card.targetValue) * 100))}%` }}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
