import React, { useMemo, useState } from 'react';

export type TransferStatus = 'pending_approval' | 'approved' | 'rejected';
export type TransferPriority = 'standard' | 'expedited' | 'urgent';
export type ReviewerRole = 'clerk' | 'supervisor' | 'manager';

export interface WarehouseLocation {
  id: string;
  code: string;
  name: string;
}

export interface InventoryItem {
  sku: string;
  name: string;
  unitCostUsd: number;
  unitWeightKg: number;
  stockByWarehouse: Record<string, number>;
}

export interface TransferLineDraft {
  id: string;
  sku: string;
  quantity: number;
}

export interface TransferRequest {
  id: string;
  sourceWarehouseId: string;
  targetWarehouseId: string;
  priority: TransferPriority;
  status: TransferStatus;
  requestedBy: string;
  createdAt: string;
  notes: string;
  lines: Array<{ sku: string; quantity: number }>;
  totalValueUsd: number;
  totalWeightKg: number;
}

export interface StockTransferConsoleProps {
  warehouses: WarehouseLocation[];
  inventory: InventoryItem[];
  requests: TransferRequest[];
  currentUser: string;
  currentRole: ReviewerRole;
  onSubmitRequest: (draft: Omit<TransferRequest, 'id' | 'status' | 'createdAt'>) => void;
  onDecideRequest: (requestId: string, decision: 'approved' | 'rejected', note: string) => void;
}

const MANAGER_THRESHOLD_USD = 10000;

const PRIORITY_STYLES: Record<TransferPriority, { label: string; className: string }> = {
  standard: { label: 'Standard', className: 'bg-slate-100 text-slate-700' },
  expedited: { label: 'Expedited', className: 'bg-amber-100 text-amber-900' },
  urgent: { label: 'Urgent', className: 'bg-rose-100 text-rose-800' },
};

const STATUS_STYLES: Record<TransferStatus, { label: string; className: string }> = {
  pending_approval: { label: 'Pending Approval', className: 'bg-sky-100 text-sky-800' },
  approved: { label: 'Approved', className: 'bg-emerald-100 text-emerald-800' },
  rejected: { label: 'Rejected', className: 'bg-rose-100 text-rose-800' },
};

function canReviewRequest(req: TransferRequest, role: ReviewerRole): boolean {
  if (req.status !== 'pending_approval' || role === 'clerk') return false;
  return req.totalValueUsd < MANAGER_THRESHOLD_USD || role === 'manager';
}

function computeTotals(lines: TransferLineDraft[], catalog: Map<string, InventoryItem>) {
  return lines.reduce(
    (acc, line) => {
      const item = catalog.get(line.sku);
      if (!item || line.quantity <= 0) return acc;
      return { valueUsd: acc.valueUsd + item.unitCostUsd * line.quantity, weightKg: acc.weightKg + item.unitWeightKg * line.quantity };
    },
    { valueUsd: 0, weightKg: 0 },
  );
}

function validateTransferDraft(
  sourceId: string,
  targetId: string,
  lines: TransferLineDraft[],
  catalog: Map<string, InventoryItem>,
): string | null {
  if (!sourceId || !targetId) return 'Select both source and destination warehouses.';
  if (sourceId === targetId) return 'Source and destination warehouses must differ.';
  if (lines.length === 0) return 'Add at least one SKU line item.';

  const seenSkus = new Set<string>();
  for (const line of lines) {
    if (!line.sku) return 'Select a SKU for every line item.';
    if (seenSkus.has(line.sku)) return `Duplicate SKU ${line.sku} in transfer request.`;
    seenSkus.add(line.sku);

    const available = catalog.get(line.sku)?.stockByWarehouse[sourceId] ?? 0;
    if (line.quantity <= 0) return `Quantity for ${line.sku} must be greater than zero.`;
    if (line.quantity > available) return `Requested ${line.quantity} of ${line.sku}, but only ${available} available.`;
  }
  return null;
}

const LineItemRow: React.FC<{
  line: TransferLineDraft;
  sourceWarehouseId: string;
  inventory: InventoryItem[];
  catalog: Map<string, InventoryItem>;
  onUpdate: (id: string, patch: Partial<TransferLineDraft>) => void;
  onRemove: (id: string) => void;
}> = ({ line, sourceWarehouseId, inventory, catalog, onUpdate, onRemove }) => {
  const item = catalog.get(line.sku);
  const available = item?.stockByWarehouse[sourceWarehouseId] ?? 0;
  const exceedsStock = Boolean(item && line.quantity > available);

  return (
    <div className="grid grid-cols-1 gap-2 rounded border border-slate-200 bg-slate-50 p-2.5 sm:grid-cols-[1.5fr_110px_110px_auto]">
      <select
        value={line.sku}
        aria-label="Select SKU"
        onChange={(e) => onUpdate(line.id, { sku: e.target.value })}
        className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
      >
        <option value="">Choose SKU...</option>
        {inventory.map((entry) => (
          <option key={entry.sku} value={entry.sku}>
            {entry.sku} — {entry.name} ({entry.stockByWarehouse[sourceWarehouseId] ?? 0} avail)
          </option>
        ))}
      </select>
      <input
        type="number"
        min={1}
        value={line.quantity}
        aria-label="Transfer quantity"
        onChange={(e) => onUpdate(line.id, { quantity: Math.max(0, Number(e.target.value)) })}
        className={`rounded border px-2.5 py-1.5 text-xs ${exceedsStock ? 'border-rose-500 bg-rose-50' : 'border-slate-300 bg-white'}`}
      />
      <div className="flex items-center text-xs text-slate-600">
        {item ? `$${(item.unitCostUsd * line.quantity).toFixed(2)}` : '—'}
      </div>
      <button type="button" onClick={() => onRemove(line.id)} className="rounded border border-rose-200 bg-white px-2.5 py-1 text-xs text-rose-700 hover:bg-rose-50">
        Remove
      </button>
    </div>
  );
};

const ApprovalQueueCard: React.FC<{
  request: TransferRequest;
  warehouseMap: Map<string, WarehouseLocation>;
  currentRole: ReviewerRole;
  onDecide: (requestId: string, decision: 'approved' | 'rejected', note: string) => void;
}> = ({ request, warehouseMap, currentRole, onDecide }) => {
  const [decisionNote, setDecisionNote] = useState('');
  const sourceCode = warehouseMap.get(request.sourceWarehouseId)?.code ?? request.sourceWarehouseId;
  const targetCode = warehouseMap.get(request.targetWarehouseId)?.code ?? request.targetWarehouseId;
  const priorityMeta = PRIORITY_STYLES[request.priority];
  const statusMeta = STATUS_STYLES[request.status];

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-slate-900">{request.id}</span>
          <span className="text-xs text-slate-600">{sourceCode} → {targetCode}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${priorityMeta.className}`}>{priorityMeta.label}</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusMeta.className}`}>{statusMeta.label}</span>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
        <span>By: {request.requestedBy}</span>
        <span>Items: {request.lines.reduce((s, l) => s + l.quantity, 0)} units</span>
        <span>Value: ${request.totalValueUsd.toLocaleString()}</span>
        <span>Weight: {request.totalWeightKg.toFixed(1)} kg</span>
      </div>
      {request.notes && <p className="mt-2 text-xs text-slate-700">{request.notes}</p>}

      {request.status === 'pending_approval' && (
        <div className="mt-3 border-t border-slate-100 pt-2.5">
          {canReviewRequest(request, currentRole) ? (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={decisionNote}
                onChange={(e) => setDecisionNote(e.target.value)}
                placeholder="Optional approval or rejection note..."
                className="flex-1 rounded border border-slate-300 px-2.5 py-1 text-xs"
              />
              <button type="button" onClick={() => onDecide(request.id, 'approved', decisionNote)} className="rounded bg-emerald-700 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-800">
                Approve
              </button>
              <button type="button" onClick={() => onDecide(request.id, 'rejected', decisionNote)} className="rounded bg-rose-700 px-3 py-1 text-xs font-medium text-white hover:bg-rose-800">
                Reject
              </button>
            </div>
          ) : (
            <p className="text-xs text-amber-700">
              Requires manager approval for transfers at or above ${MANAGER_THRESHOLD_USD.toLocaleString()}.
            </p>
          )}
        </div>
      )}
    </article>
  );
};

export const StockTransferConsole: React.FC<StockTransferConsoleProps> = ({
  warehouses, inventory, requests, currentUser, currentRole, onSubmitRequest, onDecideRequest,
}) => {
  const [sourceId, setSourceId] = useState(warehouses[0]?.id ?? '');
  const [targetId, setTargetId] = useState(warehouses[1]?.id ?? '');
  const [priority, setPriority] = useState<TransferPriority>('standard');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<TransferLineDraft[]>([{ id: 'line-1', sku: inventory[0]?.sku ?? '', quantity: 1 }]);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [queueFilter, setQueueFilter] = useState<TransferStatus | 'all'>('pending_approval');

  const warehouseMap = useMemo(() => new Map(warehouses.map((w) => [w.id, w])), [warehouses]);
  const catalog = useMemo(() => new Map(inventory.map((item) => [item.sku, item])), [inventory]);
  const totals = useMemo(() => computeTotals(lines, catalog), [lines, catalog]);
  const filteredRequests = useMemo(
    () => (queueFilter === 'all' ? requests : requests.filter((req) => req.status === queueFilter)),
    [requests, queueFilter],
  );

  const handleAddLine = () =>
    setLines((prev) => [...prev, { id: `line-${Date.now()}-${prev.length}`, sku: '', quantity: 1 }]);
  const handleUpdateLine = (id: string, patch: Partial<TransferLineDraft>) => {
    setLines((prev) => prev.map((line) => (line.id === id ? { ...line, ...patch } : line)));
    setValidationMsg(null);
  };
  const handleRemoveLine = (id: string) => setLines((prev) => prev.filter((line) => line.id !== id));

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateTransferDraft(sourceId, targetId, lines, catalog);
    if (error) { setValidationMsg(error); return; }
    onSubmitRequest({
      sourceWarehouseId: sourceId,
      targetWarehouseId: targetId,
      priority,
      requestedBy: currentUser,
      notes: notes.trim(),
      lines: lines.map((l) => ({ sku: l.sku, quantity: l.quantity })),
      totalValueUsd: totals.valueUsd,
      totalWeightKg: totals.weightKg,
    });
    setNotes('');
    setLines([{ id: `line-${Date.now()}`, sku: '', quantity: 1 }]);
    setValidationMsg(null);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_1fr]">
      <form onSubmit={handleFormSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">New Stock Transfer</h3>
          <span className="text-xs text-slate-500">Total: ${totals.valueUsd.toFixed(2)} · {totals.weightKg.toFixed(1)} kg</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-xs font-medium text-slate-700">
            Source Warehouse
            <select value={sourceId} onChange={(e) => setSourceId(e.target.value)} className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs">
              {warehouses.map((w) => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-700">
            Destination Warehouse
            <select value={targetId} onChange={(e) => setTargetId(e.target.value)} className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs">
              {warehouses.map((w) => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-700">
            Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value as TransferPriority)} className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs">
              <option value="standard">Standard</option>
              <option value="expedited">Expedited</option>
              <option value="urgent">Urgent</option>
            </select>
          </label>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">Line Items ({lines.length})</span>
            <button type="button" onClick={handleAddLine} className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">+ Add SKU</button>
          </div>
          {lines.map((line) => (
            <LineItemRow key={line.id} line={line} sourceWarehouseId={sourceId} inventory={inventory} catalog={catalog} onUpdate={handleUpdateLine} onRemove={handleRemoveLine} />
          ))}
        </div>

        <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Transfer justification or dock instructions..." className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs" />
        {validationMsg && <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{validationMsg}</div>}
        <button type="submit" className="w-full rounded bg-slate-900 py-2 text-xs font-medium text-white hover:bg-slate-800">Submit Transfer Request</button>
      </form>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">Approval Queue</h3>
          <div className="flex gap-1">
            {(['pending_approval', 'approved', 'rejected', 'all'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setQueueFilter(status)}
                className={`rounded px-2.5 py-1 text-xs font-medium ${queueFilter === status ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
              >
                {status === 'all' ? 'All' : STATUS_STYLES[status].label}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2.5">
          {filteredRequests.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">No transfer requests in this queue.</div>
          ) : (
            filteredRequests.map((req) => (
              <ApprovalQueueCard key={req.id} request={req} warehouseMap={warehouseMap} currentRole={currentRole} onDecide={onDecideRequest} />
            ))
          )}
        </div>
      </section>
    </div>
  );
};
