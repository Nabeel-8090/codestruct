import React, { useState } from 'react';

export const StockTransferConsole = (props: any) => {
  const warehouses: any[] = props.warehouses || [];
  const inventory: any[] = props.inventory || [];
  const requests: any[] = props.requests || [];

  const [fromWh, setFromWh] = useState<string>(warehouses[0] ? warehouses[0].id : '');
  const [toWh, setToWh] = useState<string>(warehouses[1] ? warehouses[1].id : '');
  const [prio, setPrio] = useState<string>('standard');
  const [noteText, setNoteText] = useState<string>('');
  const [items, setItems] = useState<any[]>([{ id: 'ln-0', sku: inventory[0] ? inventory[0].sku : '', quantity: 1 }]);
  const [errMsg, setErrMsg] = useState<string>('');
  const [tabStatus, setTabStatus] = useState<string>('pending_approval');
  const [reviewNotes, setReviewNotes] = useState<any>({});

  let estValue = 0;
  let estWeight = 0;
  for (let i = 0; i < items.length; i++) {
    for (let j = 0; j < inventory.length; j++) {
      if (inventory[j].sku === items[i].sku && items[i].quantity > 0) {
        estValue += (inventory[j].unitCostUsd || 0) * items[i].quantity;
        estWeight += (inventory[j].unitWeightKg || 0) * items[i].quantity;
      }
    }
  }

  const updateRow = (idx: number, field: string, value: any) => {
    const next = items.slice();
    next[idx] = { ...next[idx], [field]: value };
    setItems(next);
    if (errMsg) setErrMsg('');
  };

  const removeRow = (idx: number) => {
    const out: any[] = [];
    for (let i = 0; i < items.length; i++) {
      if (i !== idx) out.push(items[i]);
    }
    setItems(out);
  };

  const submitForm = (e: any) => {
    e.preventDefault();
    if (!fromWh || !toWh) { setErrMsg('Select both source and destination warehouses.'); return; }
    if (fromWh === toWh) { setErrMsg('Source and destination warehouses must differ.'); return; }
    if (items.length === 0) { setErrMsg('Add at least one SKU line item.'); return; }
    for (let i = 0; i < items.length; i++) {
      const row = items[i];
      if (!row.sku) { setErrMsg('Select a SKU for every line item.'); return; }
      for (let j = i + 1; j < items.length; j++) {
        if (items[j].sku === row.sku) { setErrMsg(`Duplicate SKU ${row.sku} in transfer request.`); return; }
      }
      let found: any = null;
      for (let k = 0; k < inventory.length; k++) {
        if (inventory[k].sku === row.sku) found = inventory[k];
      }
      const avail = found && found.stockByWarehouse ? found.stockByWarehouse[fromWh] || 0 : 0;
      if (row.quantity <= 0) { setErrMsg(`Quantity for ${row.sku} must be greater than zero.`); return; }
      if (row.quantity > avail) { setErrMsg(`Requested ${row.quantity} of ${row.sku}, but only ${avail} available.`); return; }
    }

    if (props.onSubmitRequest) {
      props.onSubmitRequest({
        sourceWarehouseId: fromWh,
        targetWarehouseId: toWh,
        priority: prio,
        requestedBy: props.currentUser || 'unknown',
        notes: noteText.trim(),
        lines: items.map((x: any) => ({ sku: x.sku, quantity: x.quantity })),
        totalValueUsd: estValue,
        totalWeightKg: estWeight,
      });
    }
    setNoteText('');
    setItems([{ id: `ln-${Date.now()}`, sku: '', quantity: 1 }]);
    setErrMsg('');
  };

  const visibleQueue: any[] = [];
  for (let i = 0; i < requests.length; i++) {
    if (tabStatus === 'all' || requests[i].status === tabStatus) visibleQueue.push(requests[i]);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_1fr]">
      <form onSubmit={submitForm} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">New Stock Transfer</h3>
          <span className="text-xs text-slate-500">Total: ${estValue.toFixed(2)} · {estWeight.toFixed(1)} kg</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-xs font-medium text-slate-700">
            Source Warehouse
            <select value={fromWh} onChange={(e) => setFromWh(e.target.value)} className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs">
              {warehouses.map((w: any) => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-700">
            Destination Warehouse
            <select value={toWh} onChange={(e) => setToWh(e.target.value)} className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs">
              {warehouses.map((w: any) => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-700">
            Priority
            <select value={prio} onChange={(e) => setPrio(e.target.value)} className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs">
              <option value="standard">Standard</option>
              <option value="expedited">Expedited</option>
              <option value="urgent">Urgent</option>
            </select>
          </label>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">Line Items ({items.length})</span>
            <button type="button" onClick={() => setItems([...items, { id: `ln-${Date.now()}-${items.length}`, sku: '', quantity: 1 }])} className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
              + Add SKU
            </button>
          </div>
          {items.map((ln: any, idx: number) => {
            let skuObj: any = null;
            for (let k = 0; k < inventory.length; k++) {
              if (inventory[k].sku === ln.sku) skuObj = inventory[k];
            }
            const availQty = skuObj && skuObj.stockByWarehouse ? skuObj.stockByWarehouse[fromWh] || 0 : 0;
            const over = skuObj && ln.quantity > availQty;
            return (
              <div key={ln.id || idx} className="grid grid-cols-1 gap-2 rounded border border-slate-200 bg-slate-50 p-2.5 sm:grid-cols-[1.5fr_110px_110px_auto]">
                <select value={ln.sku} onChange={(e) => updateRow(idx, 'sku', e.target.value)} className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
                  <option value="">Choose SKU...</option>
                  {inventory.map((inv: any) => (
                    <option key={inv.sku} value={inv.sku}>
                      {inv.sku} — {inv.name} ({inv.stockByWarehouse ? inv.stockByWarehouse[fromWh] || 0 : 0} avail)
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={ln.quantity}
                  onChange={(e) => updateRow(idx, 'quantity', Math.max(0, Number(e.target.value)))}
                  className={`rounded border px-2.5 py-1.5 text-xs ${over ? 'border-rose-500 bg-rose-50' : 'border-slate-300 bg-white'}`}
                />
                <div className="flex items-center text-xs text-slate-600">
                  {skuObj ? `$${((skuObj.unitCostUsd || 0) * ln.quantity).toFixed(2)}` : '—'}
                </div>
                <button type="button" onClick={() => removeRow(idx)} className="rounded border border-rose-200 bg-white px-2.5 py-1 text-xs text-rose-700 hover:bg-rose-50">
                  Remove
                </button>
              </div>
            );
          })}
        </div>

        <textarea rows={2} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Transfer justification or dock instructions..." className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs" />
        {errMsg && <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{errMsg}</div>}
        <button type="submit" className="w-full rounded bg-slate-900 py-2 text-xs font-medium text-white hover:bg-slate-800">
          Submit Transfer Request
        </button>
      </form>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">Approval Queue</h3>
          <div className="flex gap-1">
            <button type="button" onClick={() => setTabStatus('pending_approval')} className={`rounded px-2.5 py-1 text-xs font-medium ${tabStatus === 'pending_approval' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600'}`}>Pending Approval</button>
            <button type="button" onClick={() => setTabStatus('approved')} className={`rounded px-2.5 py-1 text-xs font-medium ${tabStatus === 'approved' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600'}`}>Approved</button>
            <button type="button" onClick={() => setTabStatus('rejected')} className={`rounded px-2.5 py-1 text-xs font-medium ${tabStatus === 'rejected' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600'}`}>Rejected</button>
            <button type="button" onClick={() => setTabStatus('all')} className={`rounded px-2.5 py-1 text-xs font-medium ${tabStatus === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600'}`}>All</button>
          </div>
        </div>

        <div className="space-y-2.5">
          {visibleQueue.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
              No transfer requests in this queue.
            </div>
          ) : (
            visibleQueue.map((req: any) => {
              let srcCode = req.sourceWarehouseId;
              let dstCode = req.targetWarehouseId;
              for (let w = 0; w < warehouses.length; w++) {
                if (warehouses[w].id === req.sourceWarehouseId) srcCode = warehouses[w].code;
                if (warehouses[w].id === req.targetWarehouseId) dstCode = warehouses[w].code;
              }
              let unitSum = 0;
              for (let l = 0; l < (req.lines || []).length; l++) unitSum += req.lines[l].quantity || 0;
              const allowed = req.status === 'pending_approval' && props.currentRole !== 'clerk' && (req.totalValueUsd < 10000 || props.currentRole === 'manager');

              return (
                <article key={req.id} className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-900">{req.id}</span>
                      <span className="text-xs text-slate-600">{srcCode} → {dstCode}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={'rounded-full px-2 py-0.5 text-[11px] font-medium ' + (req.priority === 'urgent' ? 'bg-rose-100 text-rose-800' : req.priority === 'expedited' ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-700')}>
                        {req.priority === 'urgent' ? 'Urgent' : req.priority === 'expedited' ? 'Expedited' : 'Standard'}
                      </span>
                      <span className={'rounded-full px-2 py-0.5 text-[11px] font-medium ' + (req.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : req.status === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-sky-100 text-sky-800')}>
                        {req.status === 'approved' ? 'Approved' : req.status === 'rejected' ? 'Rejected' : 'Pending Approval'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
                    <span>By: {req.requestedBy}</span>
                    <span>Items: {unitSum} units</span>
                    <span>Value: ${(req.totalValueUsd || 0).toLocaleString()}</span>
                    <span>Weight: {(req.totalWeightKg || 0).toFixed(1)} kg</span>
                  </div>
                  {req.notes && <p className="mt-2 text-xs text-slate-700">{req.notes}</p>}
                  {req.status === 'pending_approval' && (
                    <div className="mt-3 border-t border-slate-100 pt-2.5">
                      {allowed ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={reviewNotes[req.id] || ''}
                            onChange={(e) => setReviewNotes({ ...reviewNotes, [req.id]: e.target.value })}
                            placeholder="Optional approval or rejection note..."
                            className="flex-1 rounded border border-slate-300 px-2.5 py-1 text-xs"
                          />
                          <button type="button" onClick={() => props.onDecideRequest && props.onDecideRequest(req.id, 'approved', reviewNotes[req.id] || '')} className="rounded bg-emerald-700 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-800">Approve</button>
                          <button type="button" onClick={() => props.onDecideRequest && props.onDecideRequest(req.id, 'rejected', reviewNotes[req.id] || '')} className="rounded bg-rose-700 px-3 py-1 text-xs font-medium text-white hover:bg-rose-800">Reject</button>
                        </div>
                      ) : (
                        <p className="text-xs text-amber-700">Requires manager approval for transfers at or above $10,000.</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
