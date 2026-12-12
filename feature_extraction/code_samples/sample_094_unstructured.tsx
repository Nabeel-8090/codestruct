import React, { useState } from 'react';

export const WebhookDeliveryInspector = (props: any) => {
  const rawList: any[] = props.deliveries || [];
  const [filterMode, setFilterMode] = useState<string>('all');
  const [queryText, setQueryText] = useState<string>('');
  const [pickedId, setPickedId] = useState<string>(rawList[0] ? rawList[0].id : '');
  const [paneTab, setPaneTab] = useState<string>('payload');
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [busyTarget, setBusyTarget] = useState<string>('');
  const [replayMsg, setReplayMsg] = useState<any>({});
  const [didCopy, setDidCopy] = useState<boolean>(false);

  let cntAll = 0;
  let cntDel = 0;
  let cntFail = 0;
  let cntRetry = 0;
  let cntPend = 0;
  const visible: any[] = [];

  for (let i = 0; i < rawList.length; i++) {
    const item = rawList[i];
    cntAll++;
    if (item.status === 'delivered') cntDel++;
    else if (item.status === 'failed') cntFail++;
    else if (item.status === 'retrying') cntRetry++;
    else if (item.status === 'pending') cntPend++;

    const matchStatus = filterMode === 'all' || item.status === filterMode;
    const q = queryText.trim().toLowerCase();
    const matchText =
      !q ||
      (item.eventType && item.eventType.toLowerCase().indexOf(q) !== -1) ||
      (item.endpointUrl && item.endpointUrl.toLowerCase().indexOf(q) !== -1) ||
      (item.id && item.id.toLowerCase().indexOf(q) !== -1);
    if (matchStatus && matchText) {
      visible.push(item);
    }
  }

  let current: any = null;
  for (let i = 0; i < visible.length; i++) {
    if (visible[i].id === pickedId) {
      current = visible[i];
      break;
    }
  }
  if (!current && visible.length > 0) {
    current = visible[0];
  }

  const triggerReplay = async (id: string) => {
    setIsBusy(true);
    setBusyTarget(id);
    try {
      const res = await props.onReplay(id);
      setReplayMsg({ ...replayMsg, [id]: { ok: Boolean(res && res.ok), message: res && res.message ? res.message : 'Replay completed' } });
    } catch (e: any) {
      setReplayMsg({ ...replayMsg, [id]: { ok: false, message: e && e.message ? e.message : 'Replay failed' } });
    }
    setIsBusy(false);
    setBusyTarget('');
  };

  const copyActiveText = async () => {
    if (!current || typeof navigator === 'undefined' || !navigator.clipboard) return;
    let out = '';
    if (paneTab === 'payload') {
      try {
        out = JSON.stringify(current.payload, null, 2);
      } catch {
        out = String(current.payload);
      }
    } else if (paneTab === 'headers') {
      try {
        out = JSON.stringify(current.requestHeaders || {}, null, 2);
      } catch {
        out = String(current.requestHeaders);
      }
    } else {
      out = current.responseBody || '';
    }
    await navigator.clipboard.writeText(out);
    setDidCopy(true);
    setTimeout(() => setDidCopy(false), 1500);
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${filterMode === 'all' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}
          >
            All ({cntAll})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('delivered')}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${filterMode === 'delivered' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}
          >
            Delivered ({cntDel})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('failed')}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${filterMode === 'failed' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}
          >
            Failed ({cntFail})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('retrying')}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${filterMode === 'retrying' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}
          >
            Retrying ({cntRetry})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('pending')}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${filterMode === 'pending' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}
          >
            Pending ({cntPend})
          </button>
        </div>

        <input
          type="search"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Filter by event, URL, or ID..."
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs sm:w-64"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr]">
        <div className="max-h-[460px] overflow-y-auto rounded-lg border border-slate-200 bg-white">
          {visible.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No webhook deliveries match your current filter.
            </div>
          ) : (
            visible.map((row: any) => {
              const isSel = current && current.id === row.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setPickedId(row.id)}
                  className={`w-full border-b border-slate-100 px-3 py-2.5 text-left ${isSel ? 'bg-slate-100' : 'bg-white hover:bg-slate-50'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-semibold text-slate-900">{row.eventType}</span>
                    <span
                      className={
                        'rounded-full px-2 py-0.5 text-[11px] font-medium ' +
                        (row.status === 'delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : row.status === 'failed'
                            ? 'bg-rose-100 text-rose-800'
                            : row.status === 'retrying'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-slate-100 text-slate-700')
                      }
                    >
                      {row.status === 'delivered'
                        ? 'Delivered'
                        : row.status === 'failed'
                          ? 'Failed'
                          : row.status === 'retrying'
                            ? 'Retrying'
                            : 'Pending'}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span className="truncate">{row.endpointUrl}</span>
                    <span
                      className={
                        'ml-2 shrink-0 font-mono ' +
                        (row.httpStatus === null || row.httpStatus === undefined
                          ? 'text-slate-500'
                          : row.httpStatus >= 200 && row.httpStatus < 300
                            ? 'text-emerald-700'
                            : row.httpStatus >= 400 && row.httpStatus < 500
                              ? 'text-amber-700'
                              : 'text-rose-700')
                      }
                    >
                      {row.httpStatus !== null && row.httpStatus !== undefined ? row.httpStatus : '---'} ·{' '}
                      {row.durationMs === null || row.durationMs === undefined
                        ? '—'
                        : row.durationMs >= 1000
                          ? `${(row.durationMs / 1000).toFixed(2)} s`
                          : `${row.durationMs} ms`}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div>
          {current ? (
            <div className="flex h-full flex-col rounded-lg border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
                <div>
                  <h4 className="font-mono text-sm font-semibold text-slate-900">{current.eventType}</h4>
                  <p className="text-xs text-slate-500">
                    Attempt {current.attemptCount} of {current.maxAttempts} · {current.createdAt}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={copyActiveText}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {didCopy ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy && busyTarget === current.id}
                    onClick={() => triggerReplay(current.id)}
                    className="rounded bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {isBusy && busyTarget === current.id ? 'Replaying...' : 'Replay Delivery'}
                  </button>
                </div>
              </div>

              {replayMsg[current.id] && (
                <div
                  className={`border-b px-4 py-2 text-xs ${
                    replayMsg[current.id].ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-rose-200 bg-rose-50 text-rose-800'
                  }`}
                >
                  {replayMsg[current.id].message}
                </div>
              )}

              <div className="flex gap-1 border-b border-slate-200 px-4 pt-2">
                <button
                  type="button"
                  onClick={() => setPaneTab('payload')}
                  className={`border-b-2 px-3 py-1.5 text-xs font-medium ${paneTab === 'payload' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500'}`}
                >
                  Payload
                </button>
                <button
                  type="button"
                  onClick={() => setPaneTab('headers')}
                  className={`border-b-2 px-3 py-1.5 text-xs font-medium ${paneTab === 'headers' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500'}`}
                >
                  Headers
                </button>
                <button
                  type="button"
                  onClick={() => setPaneTab('response')}
                  className={`border-b-2 px-3 py-1.5 text-xs font-medium ${paneTab === 'response' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500'}`}
                >
                  Response
                </button>
              </div>

              <div className="flex-1 overflow-auto p-4">
                {paneTab === 'payload' ? (
                  <pre className="overflow-x-auto rounded bg-slate-950 p-3 font-mono text-xs text-slate-100">
                    {(() => {
                      try {
                        return JSON.stringify(current.payload, null, 2);
                      } catch {
                        return String(current.payload);
                      }
                    })()}
                  </pre>
                ) : paneTab === 'headers' ? (
                  <dl className="divide-y divide-slate-100 rounded border border-slate-200 text-xs">
                    {Object.keys(current.requestHeaders || {}).map((hk) => (
                      <div key={hk} className="grid grid-cols-[180px_1fr] gap-2 px-3 py-2">
                        <dt className="font-mono font-medium text-slate-700">{hk}</dt>
                        <dd className="break-all font-mono text-slate-600">{current.requestHeaders[hk]}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <pre className="overflow-x-auto rounded bg-slate-50 p-3 font-mono text-xs text-slate-800">
                    {current.responseBody || 'No response body captured.'}
                  </pre>
                )}
              </div>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-xs text-slate-500">
              Select a delivery to inspect its payload and headers.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
