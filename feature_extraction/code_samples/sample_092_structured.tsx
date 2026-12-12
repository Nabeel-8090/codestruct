import React, { useMemo, useState } from 'react';

export type AlertSeverity = 'nominal' | 'elevated' | 'critical';
export type TimeWindowKey = '5m' | '15m' | '60m';

export interface MetricSample {
  timestamp: string;
  p95Ms: number;
  p99Ms: number;
  errorRatePct: number;
  requestCount: number;
}

export interface ThresholdConfig {
  p95WarnMs: number;
  p95CritMs: number;
  errorWarnPct: number;
  errorCritPct: number;
}

export interface LatencyAlertCardProps {
  serviceName: string;
  samples: MetricSample[];
  thresholds: ThresholdConfig;
  onAcknowledge?: (serviceName: string, severity: AlertSeverity) => void;
}

const WINDOW_LIMITS: Record<TimeWindowKey, number> = { '5m': 5, '15m': 15, '60m': 60 };

const SEVERITY_META: Record<AlertSeverity, { label: string; border: string; pill: string; bar: string }> = {
  nominal: { label: 'Nominal', border: 'border-emerald-200', pill: 'bg-emerald-100 text-emerald-800', bar: 'bg-emerald-500' },
  elevated: { label: 'Elevated', border: 'border-amber-300', pill: 'bg-amber-100 text-amber-900', bar: 'bg-amber-500' },
  critical: { label: 'Critical', border: 'border-rose-400', pill: 'bg-rose-100 text-rose-900', bar: 'bg-rose-600' },
};

function evaluateSeverity(p95Ms: number, errorPct: number, cfg: ThresholdConfig): AlertSeverity {
  if (p95Ms >= cfg.p95CritMs || errorPct >= cfg.errorCritPct) return 'critical';
  if (p95Ms >= cfg.p95WarnMs || errorPct >= cfg.errorWarnPct) return 'elevated';
  return 'nominal';
}

function computeSummary(samples: MetricSample[]) {
  if (samples.length === 0) return { avgP95: 0, avgP99: 0, avgError: 0, totalRequests: 0 };
  const sums = samples.reduce(
    (acc, s) => ({ p95: acc.p95 + s.p95Ms, p99: acc.p99 + s.p99Ms, err: acc.err + s.errorRatePct, reqs: acc.reqs + s.requestCount }),
    { p95: 0, p99: 0, err: 0, reqs: 0 },
  );
  return {
    avgP95: sums.p95 / samples.length,
    avgP99: sums.p99 / samples.length,
    avgError: sums.err / samples.length,
    totalRequests: sums.reqs,
  };
}

const MetricTile: React.FC<{ label: string; value: string; hint: string; breached: boolean }> = ({
  label, value, hint, breached,
}) => (
  <div className={`rounded-md border p-3 ${breached ? 'border-rose-300 bg-rose-50/60' : 'border-slate-200 bg-slate-50'}`}>
    <div className="text-xs font-medium text-slate-500">{label}</div>
    <div className="mt-1 text-xl font-semibold text-slate-900">{value}</div>
    <div className="mt-0.5 text-xs text-slate-500">{hint}</div>
  </div>
);

export const LatencyAlertCard: React.FC<LatencyAlertCardProps> = ({
  serviceName, samples, thresholds, onAcknowledge,
}) => {
  const [windowKey, setWindowKey] = useState<TimeWindowKey>('15m');
  const [acknowledged, setAcknowledged] = useState(false);

  const visibleSamples = useMemo(() => samples.slice(-WINDOW_LIMITS[windowKey]), [samples, windowKey]);
  const summary = useMemo(() => computeSummary(visibleSamples), [visibleSamples]);
  const severity = useMemo(() => evaluateSeverity(summary.avgP95, summary.avgError, thresholds), [summary, thresholds]);
  const meta = SEVERITY_META[severity];
  const maxSampleP95 = useMemo(
    () => Math.max(thresholds.p95CritMs, ...visibleSamples.map((s) => s.p95Ms), 1),
    [visibleSamples, thresholds.p95CritMs],
  );

  const handleAcknowledge = () => {
    setAcknowledged(true);
    onAcknowledge?.(serviceName, severity);
  };

  return (
    <section className={`rounded-lg border-2 bg-white p-4 shadow-sm ${meta.border}`}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-slate-900">{serviceName}</h3>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.pill}`}>{meta.label}</span>
        </div>
        <div className="flex items-center gap-1">
          {(['5m', '15m', '60m'] as TimeWindowKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setWindowKey(key)}
              className={`rounded px-2 py-1 text-xs font-medium ${windowKey === key ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              {key}
            </button>
          ))}
        </div>
      </header>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricTile
          label="Avg p95 Latency"
          value={`${summary.avgP95.toFixed(0)} ms`}
          hint={`Warn ${thresholds.p95WarnMs} ms / Crit ${thresholds.p95CritMs} ms`}
          breached={summary.avgP95 >= thresholds.p95WarnMs}
        />
        <MetricTile
          label="Avg p99 Latency"
          value={`${summary.avgP99.toFixed(0)} ms`}
          hint={`Total reqs: ${summary.totalRequests.toLocaleString()}`}
          breached={summary.avgP99 >= thresholds.p95CritMs}
        />
        <MetricTile
          label="Error Rate"
          value={`${summary.avgError.toFixed(2)}%`}
          hint={`Warn ${thresholds.errorWarnPct}% / Crit ${thresholds.errorCritPct}%`}
          breached={summary.avgError >= thresholds.errorWarnPct}
        />
      </div>

      <div className="mt-4 flex h-12 items-end gap-1 rounded bg-slate-50 p-2" aria-label="Latency trend">
        {visibleSamples.map((s) => {
          const heightPct = Math.min(100, Math.round((s.p95Ms / maxSampleP95) * 100));
          const barSeverity = evaluateSeverity(s.p95Ms, s.errorRatePct, thresholds);
          return (
            <div
              key={s.timestamp}
              title={`${s.timestamp}: ${s.p95Ms}ms (${s.errorRatePct}% err)`}
              style={{ height: `${Math.max(12, heightPct)}%` }}
              className={`flex-1 rounded-t ${SEVERITY_META[barSeverity].bar}`}
            />
          );
        })}
      </div>

      {severity !== 'nominal' && (
        <footer className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <span className="text-slate-600">
            {acknowledged ? 'Alert acknowledged for current window.' : 'Threshold breach active.'}
          </span>
          <button
            type="button"
            disabled={acknowledged}
            onClick={handleAcknowledge}
            className="rounded bg-slate-900 px-3 py-1 font-medium text-white disabled:opacity-50"
          >
            {acknowledged ? 'Acknowledged' : 'Acknowledge Alert'}
          </button>
        </footer>
      )}
    </section>
  );
};
