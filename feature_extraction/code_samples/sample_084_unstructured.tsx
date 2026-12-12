import React, { useState } from 'react';

export const FunnelComparisonDashboard = (props: any) => {
  const baseSeg: any = props.baselineSegment || { segmentName: 'All Users', stages: [] };
  const allComps: any[] = Array.isArray(props.comparisonSegments) ? props.comparisonSegments : [];

  const [activeSegIds, setActiveSegIds] = useState<any[]>(() => {
    const init: any[] = [];
    for (let i = 0; i < allComps.length && i < 2; i++) {
      init.push(allComps[i].segmentId);
    }
    return init;
  });
  const [mode, setMode] = useState<string>('step');
  const [pickedStageId, setPickedStageId] = useState<any>(null);

  const stages: any[] = Array.isArray(baseSeg.stages) ? baseSeg.stages : [];
  const firstEntered = stages.length > 0 && stages[0].enteredCount ? stages[0].enteredCount : 0;
  const lastCompleted =
    stages.length > 0 && stages[stages.length - 1].completedCount
      ? stages[stages.length - 1].completedCount
      : 0;

  const overallConv = firstEntered > 0 ? Math.min(100, Math.max(0, (lastCompleted / firstEntered) * 100)) : 0;

  let totalSec = 0;
  let worstStage: any = null;
  let worstDrop = -1;
  for (let i = 0; i < stages.length; i++) {
    totalSec += stages[i].avgDurationSeconds || 0;
    const d = (stages[i].enteredCount || 0) - (stages[i].completedCount || 0);
    if (d > worstDrop) {
      worstDrop = d;
      worstStage = stages[i];
    }
  }

  let pickedStage: any = null;
  for (let i = 0; i < stages.length; i++) {
    if (stages[i].stageId === pickedStageId) {
      pickedStage = stages[i];
      break;
    }
  }

  const toggleSeg = (id: string) => {
    if (activeSegIds.indexOf(id) >= 0) {
      setActiveSegIds(activeSegIds.filter((x: any) => x !== id));
    } else {
      setActiveSegIds([...activeSegIds, id]);
    }
  };

  const exportData = () => {
    if (!props.onExportCsv) return;
    const lines = ['Stage,Entered,Completed,ConversionRate,AvgDurationSec'];
    for (let i = 0; i < stages.length; i++) {
      const st = stages[i];
      const rate = st.enteredCount > 0 ? ((st.completedCount / st.enteredCount) * 100).toFixed(2) : '0.00';
      lines.push('"' + st.stageName + '",' + st.enteredCount + ',' + st.completedCount + ',' + rate + ',' + st.avgDurationSeconds);
    }
    props.onExportCsv(lines.join('\n'));
  };

  return (
    <section className="funnel-dashboard">
      <header className="funnel-header">
        <div>
          <h2>{props.title || 'Funnel Conversion'}</h2>
          <p>{(props.dateRangeLabel || '') + ' · Baseline: ' + (baseSeg.segmentName || '')}</p>
        </div>
      </header>

      <div className="funnel-kpi-grid">
        <div className="funnel-kpi-card">
          <span className="kpi-label">Overall Conversion</span>
          <strong className="kpi-value">{overallConv.toFixed(1) + '%'}</strong>
          <small className="kpi-subtext">
            {(lastCompleted >= 1000 ? (lastCompleted / 1000).toFixed(1) + 'k' : lastCompleted) +
              ' of ' +
              (firstEntered >= 1000 ? (firstEntered / 1000).toFixed(1) + 'k' : firstEntered) +
              ' completed'}
          </small>
        </div>
        <div className="funnel-kpi-card">
          <span className="kpi-label">Total Funnel Time</span>
          <strong className="kpi-value">
            {totalSec < 60
              ? Math.round(totalSec) + 's'
              : totalSec < 3600
                ? Math.floor(totalSec / 60) + 'm ' + (Math.round(totalSec) % 60) + 's'
                : Math.floor(totalSec / 3600) + 'h ' + (Math.floor(totalSec / 60) % 60) + 'm'}
          </strong>
          <small className="kpi-subtext">{'Across ' + stages.length + ' stages'}</small>
        </div>
        <div className="funnel-kpi-card">
          <span className="kpi-label">Largest Drop-Off</span>
          <strong className="kpi-value">{worstStage ? worstStage.stageName : 'N/A'}</strong>
          <small className="kpi-subtext">
            {worstStage
              ? (worstDrop >= 1000 ? (worstDrop / 1000).toFixed(1) + 'k' : Math.max(0, worstDrop)) + ' users lost'
              : 'No stages'}
          </small>
        </div>
      </div>

      <div className="funnel-toolbar">
        <div className="segment-toggle-group">
          {allComps.map((seg: any, idx: number) => (
            <button
              key={seg.segmentId || idx}
              type="button"
              className={activeSegIds.indexOf(seg.segmentId) >= 0 ? 'segment-pill segment-pill-active' : 'segment-pill'}
              aria-pressed={activeSegIds.indexOf(seg.segmentId) >= 0}
              onClick={() => toggleSeg(seg.segmentId)}
            >
              <span className="segment-dot" style={{ backgroundColor: seg.accentColor || '#64748b' }} />
              {seg.segmentName}
            </button>
          ))}
        </div>
        <div className="funnel-mode-actions">
          <button
            type="button"
            className={mode === 'step' ? 'mode-btn mode-btn-active' : 'mode-btn'}
            onClick={() => setMode('step')}
          >
            Step-by-Step
          </button>
          <button
            type="button"
            className={mode === 'cumulative' ? 'mode-btn mode-btn-active' : 'mode-btn'}
            onClick={() => setMode('cumulative')}
          >
            Cumulative
          </button>
          {props.onExportCsv ? (
            <button type="button" className="export-csv-btn" onClick={exportData}>
              Export CSV
            </button>
          ) : null}
        </div>
      </div>

      <div className="funnel-stage-list">
        {stages.map((st: any, idx: number) => {
          const denom = mode === 'cumulative' ? firstEntered : st.enteredCount;
          const rate = denom > 0 ? Math.min(100, Math.max(0, (st.completedCount / denom) * 100)) : 0;
          const dropped = Math.max(0, (st.enteredCount || 0) - (st.completedCount || 0));
          return (
            <div
              key={st.stageId || idx}
              className={pickedStageId === st.stageId ? 'funnel-stage-row funnel-stage-selected' : 'funnel-stage-row'}
              onClick={() => setPickedStageId(pickedStageId === st.stageId ? null : st.stageId)}
            >
              <div className="stage-header-col">
                <span className="stage-step-num">{'Stage ' + (idx + 1)}</span>
                <strong>{st.stageName}</strong>
                <small>
                  {(st.completedCount >= 1000000
                    ? (st.completedCount / 1000000).toFixed(1) + 'M'
                    : st.completedCount >= 1000
                      ? (st.completedCount / 1000).toFixed(1) + 'k'
                      : st.completedCount) +
                    ' / ' +
                    (st.enteredCount >= 1000000
                      ? (st.enteredCount / 1000000).toFixed(1) + 'M'
                      : st.enteredCount >= 1000
                        ? (st.enteredCount / 1000).toFixed(1) + 'k'
                        : st.enteredCount) +
                    ' users · Avg ' +
                    (st.avgDurationSeconds < 60
                      ? Math.round(st.avgDurationSeconds) + 's'
                      : Math.floor(st.avgDurationSeconds / 60) + 'm ' + (Math.round(st.avgDurationSeconds) % 60) + 's')}
                </small>
              </div>
              <div className="stage-bars-col">
                <div className="stage-bar-track">
                  <div className="stage-bar-fill" style={{ width: rate + '%' }} />
                  <span className="stage-bar-label">{rate.toFixed(1) + '%'}</span>
                </div>
                <div className="comparison-deltas">
                  {allComps
                    .filter((seg: any) => activeSegIds.indexOf(seg.segmentId) >= 0)
                    .map((seg: any) => {
                      const segStages: any[] = Array.isArray(seg.stages) ? seg.stages : [];
                      let found: any = null;
                      for (let j = 0; j < segStages.length; j++) {
                        if (segStages[j].stageId === st.stageId) {
                          found = segStages[j];
                          break;
                        }
                      }
                      if (!found) return null;
                      const sDenom = mode === 'cumulative' ? (segStages[0] ? segStages[0].enteredCount : 0) : found.enteredCount;
                      const sRate = sDenom > 0 ? Math.min(100, Math.max(0, (found.completedCount / sDenom) * 100)) : 0;
                      const diff = sRate - rate;
                      return (
                        <span key={seg.segmentId} className="segment-delta-chip">
                          <i style={{ backgroundColor: seg.accentColor || '#64748b' }} />
                          {seg.segmentName + ': ' + sRate.toFixed(1) + '% (' + (diff >= 0 ? '+' : '') + diff.toFixed(1) + 'pp)'}
                        </span>
                      );
                    })}
                </div>
              </div>
              <div className="stage-dropoff-col">
                <span className="dropoff-count">
                  {'-' + (dropped >= 1000 ? (dropped / 1000).toFixed(1) + 'k' : dropped)}
                </span>
                <small>dropped</small>
              </div>
            </div>
          );
        })}
      </div>

      {pickedStage ? (
        <aside className="stage-detail-panel">
          <div className="detail-panel-head">
            <h3>{pickedStage.stageName + ' — Drop-Off Breakdown'}</h3>
            <button type="button" onClick={() => setPickedStageId(null)}>
              Close
            </button>
          </div>
          {Array.isArray(pickedStage.dropOffReasons) && pickedStage.dropOffReasons.length > 0 ? (
            <ul className="dropoff-reason-list">
              {[...pickedStage.dropOffReasons]
                .sort((a: any, b: any) => (b.count || 0) - (a.count || 0))
                .map((r: any, idx: number) => {
                  const totalD = Math.max(1, (pickedStage.enteredCount || 0) - (pickedStage.completedCount || 0));
                  const pct = Math.min(100, Math.max(0, ((r.count || 0) / totalD) * 100));
                  return (
                    <li key={r.reason || idx} className="dropoff-reason-item">
                      <span>{r.reason}</span>
                      <strong>
                        {(r.count >= 1000 ? (r.count / 1000).toFixed(1) + 'k' : r.count) +
                          ' (' +
                          pct.toFixed(1) +
                          '%)'}
                      </strong>
                    </li>
                  );
                })}
            </ul>
          ) : (
            <p className="detail-empty">No drop-off reasons recorded for this stage.</p>
          )}
        </aside>
      ) : null}
    </section>
  );
};
