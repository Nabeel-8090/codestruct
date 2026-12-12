import React, { useMemo, useState } from 'react';

export interface DropOffReason {
  reason: string;
  count: number;
}

export interface FunnelStageMetric {
  stageId: string;
  stageName: string;
  enteredCount: number;
  completedCount: number;
  avgDurationSeconds: number;
  dropOffReasons?: DropOffReason[];
}

export interface SegmentSeries {
  segmentId: string;
  segmentName: string;
  accentColor: string;
  stages: FunnelStageMetric[];
}

export type ConversionViewMode = 'step' | 'cumulative';

export interface FunnelComparisonProps {
  title: string;
  dateRangeLabel: string;
  baselineSegment: SegmentSeries;
  comparisonSegments: SegmentSeries[];
  onExportCsv?: (csvContent: string) => void;
}

export function computeRatePercent(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return Math.min(100, Math.max(0, (numerator / denominator) * 100));
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatDurationLabel(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  if (safe < 60) return `${safe}s`;
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  if (minutes < 60) return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export function formatCompactCount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return String(value);
}

function getStageRate(stage: FunnelStageMetric, firstStageEntered: number, mode: ConversionViewMode): number {
  const denominator = mode === 'cumulative' ? firstStageEntered : stage.enteredCount;
  return computeRatePercent(stage.completedCount, denominator);
}

function findLargestDropStage(stages: FunnelStageMetric[]): FunnelStageMetric | null {
  return stages.reduce<FunnelStageMetric | null>((worst, stage) => {
    const drop = Math.max(0, stage.enteredCount - stage.completedCount);
    const worstDrop = worst ? Math.max(0, worst.enteredCount - worst.completedCount) : -1;
    return drop > worstDrop ? stage : worst;
  }, null);
}

interface KpiCardItem {
  label: string;
  value: string;
  subtext: string;
}

const FunnelKpiBar: React.FC<{ items: KpiCardItem[] }> = ({ items }) => (
  <div className="funnel-kpi-grid">
    {items.map((item) => (
      <div key={item.label} className="funnel-kpi-card">
        <span className="kpi-label">{item.label}</span>
        <strong className="kpi-value">{item.value}</strong>
        <small className="kpi-subtext">{item.subtext}</small>
      </div>
    ))}
  </div>
);

const SegmentFilterBar: React.FC<{
  segments: SegmentSeries[];
  visibleIds: string[];
  mode: ConversionViewMode;
  onToggleSegment: (segmentId: string) => void;
  onModeChange: (mode: ConversionViewMode) => void;
  onExport?: () => void;
}> = ({ segments, visibleIds, mode, onToggleSegment, onModeChange, onExport }) => (
  <div className="funnel-toolbar">
    <div className="segment-toggle-group" role="group" aria-label="Comparison segments">
      {segments.map((segment) => {
        const active = visibleIds.includes(segment.segmentId);
        return (
          <button
            key={segment.segmentId}
            type="button"
            className={active ? 'segment-pill segment-pill-active' : 'segment-pill'}
            aria-pressed={active}
            onClick={() => onToggleSegment(segment.segmentId)}
          >
            <span className="segment-dot" style={{ backgroundColor: segment.accentColor }} aria-hidden="true" />
            {segment.segmentName}
          </button>
        );
      })}
    </div>
    <div className="funnel-mode-actions">
      <button type="button" className={mode === 'step' ? 'mode-btn mode-btn-active' : 'mode-btn'} onClick={() => onModeChange('step')}>
        Step-by-Step
      </button>
      <button type="button" className={mode === 'cumulative' ? 'mode-btn mode-btn-active' : 'mode-btn'} onClick={() => onModeChange('cumulative')}>
        Cumulative
      </button>
      {onExport && <button type="button" className="export-csv-btn" onClick={onExport}>Export CSV</button>}
    </div>
  </div>
);

const StageComparisonRow: React.FC<{
  stageIndex: number;
  baselineStage: FunnelStageMetric;
  baselineFirstEntered: number;
  visibleComparisons: SegmentSeries[];
  mode: ConversionViewMode;
  isSelected: boolean;
  onSelect: (stageId: string) => void;
}> = ({ stageIndex, baselineStage, baselineFirstEntered, visibleComparisons, mode, isSelected, onSelect }) => {
  const baselineRate = getStageRate(baselineStage, baselineFirstEntered, mode);
  const dropCount = Math.max(0, baselineStage.enteredCount - baselineStage.completedCount);

  return (
    <div
      className={isSelected ? 'funnel-stage-row funnel-stage-selected' : 'funnel-stage-row'}
      onClick={() => onSelect(baselineStage.stageId)}
    >
      <div className="stage-header-col">
        <span className="stage-step-num">Stage {stageIndex + 1}</span>
        <strong>{baselineStage.stageName}</strong>
        <small>
          {formatCompactCount(baselineStage.completedCount)} / {formatCompactCount(baselineStage.enteredCount)} users · Avg {formatDurationLabel(baselineStage.avgDurationSeconds)}
        </small>
      </div>
      <div className="stage-bars-col">
        <div className="stage-bar-track">
          <div className="stage-bar-fill" style={{ width: `${baselineRate}%` }} />
          <span className="stage-bar-label">{formatPercent(baselineRate)}</span>
        </div>
        <div className="comparison-deltas">
          {visibleComparisons.map((segment) => {
            const match = segment.stages.find((s) => s.stageId === baselineStage.stageId);
            if (!match) return null;
            const segRate = getStageRate(match, segment.stages[0]?.enteredCount ?? 0, mode);
            const delta = segRate - baselineRate;
            return (
              <span key={segment.segmentId} className="segment-delta-chip">
                <i style={{ backgroundColor: segment.accentColor }} />
                {segment.segmentName}: {formatPercent(segRate)} ({delta >= 0 ? '+' : ''}{delta.toFixed(1)}pp)
              </span>
            );
          })}
        </div>
      </div>
      <div className="stage-dropoff-col">
        <span className="dropoff-count">-{formatCompactCount(dropCount)}</span>
        <small>dropped</small>
      </div>
    </div>
  );
};

const StageDetailPanel: React.FC<{ stage: FunnelStageMetric | null; onClose: () => void }> = ({ stage, onClose }) => {
  if (!stage) return null;
  const sortedReasons = [...(stage.dropOffReasons ?? [])].sort((a, b) => b.count - a.count);
  const totalDrop = Math.max(1, stage.enteredCount - stage.completedCount);

  return (
    <aside className="stage-detail-panel" aria-label="Stage drop-off details">
      <div className="detail-panel-head">
        <h3>{stage.stageName} — Drop-Off Breakdown</h3>
        <button type="button" onClick={onClose}>Close</button>
      </div>
      {sortedReasons.length === 0 ? (
        <p className="detail-empty">No drop-off reasons recorded for this stage.</p>
      ) : (
        <ul className="dropoff-reason-list">
          {sortedReasons.map((item) => (
            <li key={item.reason} className="dropoff-reason-item">
              <span>{item.reason}</span>
              <strong>{formatCompactCount(item.count)} ({formatPercent(computeRatePercent(item.count, totalDrop))})</strong>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
};

export const FunnelComparisonDashboard: React.FC<FunnelComparisonProps> = ({
  title,
  dateRangeLabel,
  baselineSegment,
  comparisonSegments,
  onExportCsv,
}) => {
  const [visibleSegmentIds, setVisibleSegmentIds] = useState<string[]>(() =>
    comparisonSegments.slice(0, 2).map((s) => s.segmentId)
  );
  const [viewMode, setViewMode] = useState<ConversionViewMode>('step');
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);

  const visibleComparisons = useMemo(
    () => comparisonSegments.filter((s) => visibleSegmentIds.includes(s.segmentId)),
    [comparisonSegments, visibleSegmentIds]
  );

  const kpiItems = useMemo<KpiCardItem[]>(() => {
    const stages = baselineSegment.stages;
    const firstEntered = stages[0]?.enteredCount ?? 0;
    const lastCompleted = stages[stages.length - 1]?.completedCount ?? 0;
    const totalDuration = stages.reduce((sum, s) => sum + s.avgDurationSeconds, 0);
    const bottleneck = findLargestDropStage(stages);
    return [
      {
        label: 'Overall Conversion',
        value: formatPercent(computeRatePercent(lastCompleted, firstEntered)),
        subtext: `${formatCompactCount(lastCompleted)} of ${formatCompactCount(firstEntered)} completed`,
      },
      { label: 'Total Funnel Time', value: formatDurationLabel(totalDuration), subtext: `Across ${stages.length} stages` },
      {
        label: 'Largest Drop-Off',
        value: bottleneck ? bottleneck.stageName : 'N/A',
        subtext: bottleneck ? `${formatCompactCount(Math.max(0, bottleneck.enteredCount - bottleneck.completedCount))} users lost` : 'No stages',
      },
    ];
  }, [baselineSegment]);

  const selectedStage = useMemo(
    () => baselineSegment.stages.find((s) => s.stageId === selectedStageId) ?? null,
    [baselineSegment.stages, selectedStageId]
  );

  const handleToggleSegment = (segmentId: string) => {
    setVisibleSegmentIds((prev) =>
      prev.includes(segmentId) ? prev.filter((id) => id !== segmentId) : [...prev, segmentId]
    );
  };

  const handleExport = () => {
    if (!onExportCsv) return;
    const header = 'Stage,Entered,Completed,ConversionRate,AvgDurationSec';
    const rows = baselineSegment.stages.map((s) =>
      [`"${s.stageName}"`, s.enteredCount, s.completedCount, computeRatePercent(s.completedCount, s.enteredCount).toFixed(2), s.avgDurationSeconds].join(',')
    );
    onExportCsv([header, ...rows].join('\n'));
  };

  const firstEntered = baselineSegment.stages[0]?.enteredCount ?? 0;

  return (
    <section className="funnel-dashboard">
      <header className="funnel-header">
        <div>
          <h2>{title}</h2>
          <p>{dateRangeLabel} · Baseline: {baselineSegment.segmentName}</p>
        </div>
      </header>
      <FunnelKpiBar items={kpiItems} />
      <SegmentFilterBar
        segments={comparisonSegments}
        visibleIds={visibleSegmentIds}
        mode={viewMode}
        onToggleSegment={handleToggleSegment}
        onModeChange={setViewMode}
        onExport={onExportCsv ? handleExport : undefined}
      />
      <div className="funnel-stage-list">
        {baselineSegment.stages.map((stage, index) => (
          <StageComparisonRow
            key={stage.stageId}
            stageIndex={index}
            baselineStage={stage}
            baselineFirstEntered={firstEntered}
            visibleComparisons={visibleComparisons}
            mode={viewMode}
            isSelected={selectedStageId === stage.stageId}
            onSelect={(id) => setSelectedStageId((prev) => (prev === id ? null : id))}
          />
        ))}
      </div>
      <StageDetailPanel stage={selectedStage} onClose={() => setSelectedStageId(null)} />
    </section>
  );
};
