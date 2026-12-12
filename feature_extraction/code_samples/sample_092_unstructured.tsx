import React, { useState } from 'react';

export const LatencyAlertCard = (props: any) => {
  const [win, setWin] = useState<string>('15m');
  const [acked, setAcked] = useState<boolean>(false);

  const list: any[] = props.samples || [];
  const sliceCount = win === '5m' ? 5 : win === '15m' ? 15 : 60;
  const recent = list.slice(Math.max(0, list.length - sliceCount));

  let sum95 = 0;
  let sum99 = 0;
  let sumErr = 0;
  let sumReq = 0;
  let peak95 = props.thresholds && props.thresholds.p95CritMs ? props.thresholds.p95CritMs : 500;
  for (let i = 0; i < recent.length; i++) {
    sum95 += recent[i].p95Ms || 0;
    sum99 += recent[i].p99Ms || 0;
    sumErr += recent[i].errorRatePct || 0;
    sumReq += recent[i].requestCount || 0;
    if ((recent[i].p95Ms || 0) > peak95) peak95 = recent[i].p95Ms;
  }

  const avg95 = recent.length > 0 ? sum95 / recent.length : 0;
  const avg99 = recent.length > 0 ? sum99 / recent.length : 0;
  const avgErr = recent.length > 0 ? sumErr / recent.length : 0;

  const warnMs = props.thresholds && props.thresholds.p95WarnMs ? props.thresholds.p95WarnMs : 250;
  const critMs = props.thresholds && props.thresholds.p95CritMs ? props.thresholds.p95CritMs : 500;
  const warnErr = props.thresholds && props.thresholds.errorWarnPct ? props.thresholds.errorWarnPct : 1.5;
  const critErr = props.thresholds && props.thresholds.errorCritPct ? props.thresholds.errorCritPct : 5.0;

  let level = 'nominal';
  if (avg95 >= critMs || avgErr >= critErr) {
    level = 'critical';
  } else if (avg95 >= warnMs || avgErr >= warnErr) {
    level = 'elevated';
  }

  return (
    <section
      className={
        'rounded-lg border-2 bg-white p-4 shadow-sm ' +
        (level === 'critical'
          ? 'border-rose-400'
          : level === 'elevated'
            ? 'border-amber-300'
            : 'border-emerald-200')
      }
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-slate-900">{props.serviceName || 'unknown-service'}</h3>
          <span
            className={
              'rounded-full px-2.5 py-0.5 text-xs font-medium ' +
              (level === 'critical'
                ? 'bg-rose-100 text-rose-900'
                : level === 'elevated'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-emerald-100 text-emerald-800')
            }
          >
            {level === 'critical' ? 'Critical' : level === 'elevated' ? 'Elevated' : 'Nominal'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setWin('5m')}
            className={`rounded px-2 py-1 text-xs font-medium ${win === '5m' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            5m
          </button>
          <button
            type="button"
            onClick={() => setWin('15m')}
            className={`rounded px-2 py-1 text-xs font-medium ${win === '15m' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            15m
          </button>
          <button
            type="button"
            onClick={() => setWin('60m')}
            className={`rounded px-2 py-1 text-xs font-medium ${win === '60m' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            60m
          </button>
        </div>
      </header>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className={`rounded-md border p-3 ${avg95 >= warnMs ? 'border-rose-300 bg-rose-50/60' : 'border-slate-200 bg-slate-50'}`}>
          <div className="text-xs font-medium text-slate-500">Avg p95 Latency</div>
          <div className="mt-1 text-xl font-semibold text-slate-900">{avg95.toFixed(0)} ms</div>
          <div className="mt-0.5 text-xs text-slate-500">Warn {warnMs} ms / Crit {critMs} ms</div>
        </div>
        <div className={`rounded-md border p-3 ${avg99 >= critMs ? 'border-rose-300 bg-rose-50/60' : 'border-slate-200 bg-slate-50'}`}>
          <div className="text-xs font-medium text-slate-500">Avg p99 Latency</div>
          <div className="mt-1 text-xl font-semibold text-slate-900">{avg99.toFixed(0)} ms</div>
          <div className="mt-0.5 text-xs text-slate-500">Total reqs: {sumReq.toLocaleString()}</div>
        </div>
        <div className={`rounded-md border p-3 ${avgErr >= warnErr ? 'border-rose-300 bg-rose-50/60' : 'border-slate-200 bg-slate-50'}`}>
          <div className="text-xs font-medium text-slate-500">Error Rate</div>
          <div className="mt-1 text-xl font-semibold text-slate-900">{avgErr.toFixed(2)}%</div>
          <div className="mt-0.5 text-xs text-slate-500">Warn {warnErr}% / Crit {critErr}%</div>
        </div>
      </div>

      <div className="mt-4 flex h-12 items-end gap-1 rounded bg-slate-50 p-2">
        {recent.map((item: any, idx: number) => {
          const pct = Math.min(100, Math.round(((item.p95Ms || 0) / (peak95 || 1)) * 100));
          const barColor =
            item.p95Ms >= critMs || item.errorRatePct >= critErr
              ? 'bg-rose-600'
              : item.p95Ms >= warnMs || item.errorRatePct >= warnErr
                ? 'bg-amber-500'
                : 'bg-emerald-500';
          return (
            <div
              key={item.timestamp || idx}
              title={`${item.timestamp}: ${item.p95Ms}ms (${item.errorRatePct}% err)`}
              style={{ height: `${pct < 12 ? 12 : pct}%` }}
              className={`flex-1 rounded-t ${barColor}`}
            />
          );
        })}
      </div>

      {level !== 'nominal' && (
        <footer className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <span className="text-slate-600">{acked ? 'Alert acknowledged for current window.' : 'Threshold breach active.'}</span>
          <button
            type="button"
            disabled={acked}
            onClick={() => {
              setAcked(true);
              if (props.onAcknowledge) props.onAcknowledge(props.serviceName, level);
            }}
            className="rounded bg-slate-900 px-3 py-1 font-medium text-white disabled:opacity-50"
          >
            {acked ? 'Acknowledged' : 'Acknowledge Alert'}
          </button>
        </footer>
      )}
    </section>
  );
};
