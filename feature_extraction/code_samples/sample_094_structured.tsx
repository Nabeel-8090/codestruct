import React, { useMemo, useState } from 'react';

export type DeliveryStatus = 'delivered' | 'failed' | 'retrying' | 'pending';
export type InspectorTab = 'payload' | 'headers' | 'response';

export interface WebhookDelivery {
  id: string;
  eventType: string;
  endpointUrl: string;
  status: DeliveryStatus;
  httpStatus: number | null;
  durationMs: number | null;
  attemptCount: number;
  maxAttempts: number;
  createdAt: string;
  requestHeaders: Record<string, string>;
  payload: unknown;
  responseBody: string;
}

export interface ReplayOutcome {
  ok: boolean;
  message: string;
}

export interface WebhookDeliveryInspectorProps {
  deliveries: WebhookDelivery[];
  onReplay: (deliveryId: string) => Promise<ReplayOutcome>;
}

const STATUS_META: Record<DeliveryStatus, { label: string; pillClass: string }> = {
  delivered: { label: 'Delivered', pillClass: 'bg-emerald-100 text-emerald-800' },
  failed: { label: 'Failed', pillClass: 'bg-rose-100 text-rose-800' },
  retrying: { label: 'Retrying', pillClass: 'bg-amber-100 text-amber-900' },
  pending: { label: 'Pending', pillClass: 'bg-slate-100 text-slate-700' },
};

const ALL_STATUSES: DeliveryStatus[] = ['delivered', 'failed', 'retrying', 'pending'];

function formatDuration(durationMs: number | null): string {
  if (durationMs === null) return '—';
  return durationMs >= 1000 ? `${(durationMs / 1000).toFixed(2)} s` : `${durationMs} ms`;
}

function formatJson(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function getHttpStatusClass(code: number | null): string {
  if (code === null) return 'text-slate-500';
  if (code >= 200 && code < 300) return 'text-emerald-700';
  if (code >= 400 && code < 500) return 'text-amber-700';
  return 'text-rose-700';
}

function computeStatusCounts(deliveries: WebhookDelivery[]): Record<DeliveryStatus, number> {
  const counts: Record<DeliveryStatus, number> = { delivered: 0, failed: 0, retrying: 0, pending: 0 };
  for (const item of deliveries) counts[item.status] += 1;
  return counts;
}

const StatusSummaryBar: React.FC<{
  counts: Record<DeliveryStatus, number>;
  activeStatus: DeliveryStatus | 'all';
  onSelect: (status: DeliveryStatus | 'all') => void;
}> = ({ counts, activeStatus, onSelect }) => {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const btnClass = (active: boolean) =>
    `rounded-md border px-3 py-1.5 text-xs font-medium ${active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => onSelect('all')} className={btnClass(activeStatus === 'all')}>
        All ({total})
      </button>
      {ALL_STATUSES.map((status) => (
        <button key={status} type="button" onClick={() => onSelect(status)} className={btnClass(activeStatus === status)}>
          {STATUS_META[status].label} ({counts[status]})
        </button>
      ))}
    </div>
  );
};

const DeliveryRow: React.FC<{ delivery: WebhookDelivery; selected: boolean; onSelect: (id: string) => void }> = ({
  delivery, selected, onSelect,
}) => {
  const meta = STATUS_META[delivery.status];
  return (
    <button
      type="button"
      onClick={() => onSelect(delivery.id)}
      className={`w-full border-b border-slate-100 px-3 py-2.5 text-left transition-colors ${selected ? 'bg-slate-100' : 'bg-white hover:bg-slate-50'}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate font-mono text-xs font-semibold text-slate-900">{delivery.eventType}</span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.pillClass}`}>{meta.label}</span>
      </div>
      <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
        <span className="truncate">{delivery.endpointUrl}</span>
        <span className={`ml-2 shrink-0 font-mono ${getHttpStatusClass(delivery.httpStatus)}`}>
          {delivery.httpStatus ?? '---'} · {formatDuration(delivery.durationMs)}
        </span>
      </div>
    </button>
  );
};

const PayloadDetailPane: React.FC<{
  delivery: WebhookDelivery;
  replaying: boolean;
  replayFeedback: ReplayOutcome | null;
  onReplay: (id: string) => void;
}> = ({ delivery, replaying, replayFeedback, onReplay }) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('payload');
  const [copied, setCopied] = useState(false);

  const formattedPayload = useMemo(() => formatJson(delivery.payload), [delivery.payload]);
  const headerEntries = useMemo(() => Object.entries(delivery.requestHeaders), [delivery.requestHeaders]);

  const handleCopy = async () => {
    const content = activeTab === 'payload' ? formattedPayload : activeTab === 'headers' ? formatJson(delivery.requestHeaders) : delivery.responseBody;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="flex h-full flex-col rounded-lg border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div>
          <h4 className="font-mono text-sm font-semibold text-slate-900">{delivery.eventType}</h4>
          <p className="text-xs text-slate-500">Attempt {delivery.attemptCount} of {delivery.maxAttempts} · {delivery.createdAt}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={handleCopy} className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            disabled={replaying}
            onClick={() => onReplay(delivery.id)}
            className="rounded bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {replaying ? 'Replaying...' : 'Replay Delivery'}
          </button>
        </div>
      </div>

      {replayFeedback && (
        <div className={`border-b px-4 py-2 text-xs ${replayFeedback.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'}`}>
          {replayFeedback.message}
        </div>
      )}

      <div className="flex gap-1 border-b border-slate-200 px-4 pt-2">
        {(['payload', 'headers', 'response'] as InspectorTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`border-b-2 px-3 py-1.5 text-xs font-medium capitalize ${activeTab === tab ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-4">
        {activeTab === 'payload' && (
          <pre className="overflow-x-auto rounded bg-slate-950 p-3 font-mono text-xs text-slate-100">{formattedPayload}</pre>
        )}
        {activeTab === 'headers' && (
          <dl className="divide-y divide-slate-100 rounded border border-slate-200 text-xs">
            {headerEntries.map(([key, val]) => (
              <div key={key} className="grid grid-cols-[180px_1fr] gap-2 px-3 py-2">
                <dt className="font-mono font-medium text-slate-700">{key}</dt>
                <dd className="break-all font-mono text-slate-600">{val}</dd>
              </div>
            ))}
          </dl>
        )}
        {activeTab === 'response' && (
          <pre className="overflow-x-auto rounded bg-slate-50 p-3 font-mono text-xs text-slate-800">
            {delivery.responseBody || 'No response body captured.'}
          </pre>
        )}
      </div>
    </div>
  );
};

export const WebhookDeliveryInspector: React.FC<WebhookDeliveryInspectorProps> = ({ deliveries, onReplay }) => {
  const [statusFilter, setStatusFilter] = useState<DeliveryStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(deliveries[0]?.id ?? null);
  const [replayingId, setReplayingId] = useState<string | null>(null);
  const [feedbackById, setFeedbackById] = useState<Record<string, ReplayOutcome>>({});

  const counts = useMemo(() => computeStatusCounts(deliveries), [deliveries]);

  const filteredDeliveries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return deliveries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!query) return true;
      return item.eventType.toLowerCase().includes(query) || item.endpointUrl.toLowerCase().includes(query) || item.id.toLowerCase().includes(query);
    });
  }, [deliveries, statusFilter, searchQuery]);

  const activeDelivery = useMemo(
    () => filteredDeliveries.find((d) => d.id === selectedId) ?? filteredDeliveries[0] ?? null,
    [filteredDeliveries, selectedId],
  );

  const handleReplay = async (deliveryId: string) => {
    setReplayingId(deliveryId);
    try {
      const outcome = await onReplay(deliveryId);
      setFeedbackById((prev) => ({ ...prev, [deliveryId]: outcome }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Replay request failed';
      setFeedbackById((prev) => ({ ...prev, [deliveryId]: { ok: false, message } }));
    } finally {
      setReplayingId(null);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusSummaryBar counts={counts} activeStatus={statusFilter} onSelect={setStatusFilter} />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter by event, URL, or ID..."
          aria-label="Filter webhook deliveries"
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs sm:w-64"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr]">
        <div className="max-h-[460px] overflow-y-auto rounded-lg border border-slate-200 bg-white">
          {filteredDeliveries.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">No webhook deliveries match your current filter.</div>
          ) : (
            filteredDeliveries.map((item) => (
              <DeliveryRow key={item.id} delivery={item} selected={activeDelivery?.id === item.id} onSelect={setSelectedId} />
            ))
          )}
        </div>

        <div>
          {activeDelivery ? (
            <PayloadDetailPane
              delivery={activeDelivery}
              replaying={replayingId === activeDelivery.id}
              replayFeedback={feedbackById[activeDelivery.id] ?? null}
              onReplay={handleReplay}
            />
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
