import React, { useState } from 'react';

export const PaymentInvoiceEditor = (props: any) => {
  const init = props.initialDraft || {};
  const [invNum, setInvNum] = useState<any>(init.invoiceNumber || '');
  const [issueDt, setIssueDt] = useState<any>(init.issueDate || '2026-01-01');
  const [dueDt, setDueDt] = useState<any>(init.dueDate || '2026-01-31');
  const [cur, setCur] = useState<any>(init.currency || 'USD');
  const [custName, setCustName] = useState<any>(init.customer ? init.customer.companyName : '');
  const [custEmail, setCustEmail] = useState<any>(init.customer ? init.customer.contactEmail : '');
  const [custTax, setCustTax] = useState<any>(init.customer ? init.customer.taxId || '' : '');
  const [rows, setRows] = useState<any[]>(Array.isArray(init.items) ? init.items : []);
  const [ship, setShip] = useState<any>(typeof init.shippingCents === 'number' ? init.shippingCents : 0);
  const [note, setNote] = useState<any>(init.notes || '');
  const [previewOpen, setPreviewOpen] = useState<boolean>(true);
  const [busy, setBusy] = useState<boolean>(false);
  const [savedAt, setSavedAt] = useState<string>('');

  let grossSub = 0;
  let discSub = 0;
  let taxSub = 0;
  for (let i = 0; i < rows.length; i++) {
    const it = rows[i];
    const g = Math.round((it.quantity > 0 ? it.quantity : 0) * (it.unitPriceCents > 0 ? it.unitPriceCents : 0));
    const d =
      it.discountMode === 'percent'
        ? Math.min(g, Math.round((g * Math.min(100, Math.max(0, it.discountValue || 0))) / 100))
        : Math.min(g, Math.round(Math.max(0, it.discountValue || 0)));
    const tx = Math.round(((g - d) * Math.min(100, Math.max(0, it.taxRatePercent || 0))) / 100);
    grossSub += g;
    discSub += d;
    taxSub += tx;
  }
  const shipSafe = ship > 0 ? ship : 0;
  const grandTotal = grossSub - discSub + taxSub + shipSafe;

  const errs: string[] = [];
  if (!String(invNum).trim()) errs.push('Invoice number is required.');
  if (!String(custName).trim()) errs.push('Customer company name is required.');
  if (rows.length === 0) errs.push('Add at least one line item.');
  for (let i = 0; i < rows.length; i++) {
    if (!String(rows[i].description || '').trim()) errs.push(`Line ${i + 1}: description is empty.`);
    if ((rows[i].quantity || 0) <= 0) errs.push(`Line ${i + 1}: quantity must exceed zero.`);
  }

  const makePayload = () => ({
    invoiceNumber: invNum,
    issueDate: issueDt,
    dueDate: dueDt,
    currency: cur,
    customer: { companyName: custName, contactEmail: custEmail, taxId: custTax },
    items: rows,
    shippingCents: shipSafe,
    notes: note,
  });

  const makeTotals = () => ({
    grossSubtotalCents: grossSub,
    totalDiscountCents: discSub,
    totalTaxCents: taxSub,
    shippingCents: shipSafe,
    grandTotalCents: grandTotal,
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: previewOpen ? '1.2fr 1fr' : '1fr', gap: '20px' }}>
      <div style={{ border: '1px solid #e5e7eb', padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div>
            <h2 style={{ margin: 0 }}>Invoice Editor</h2>
            {savedAt ? <small style={{ color: '#6b7280' }}>Saved at {savedAt}</small> : null}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={() => setPreviewOpen(!previewOpen)}>
              {previewOpen ? 'Hide Preview' : 'Show Preview'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (props.onSaveDraft) props.onSaveDraft(makePayload(), makeTotals());
                setSavedAt(new Date().toLocaleTimeString());
              }}
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={errs.length > 0 || busy}
              onClick={async () => {
                if (errs.length > 0 || !props.onSendInvoice) return;
                setBusy(true);
                try {
                  await props.onSendInvoice(makePayload(), makeTotals());
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? 'Sending...' : 'Send Invoice'}
            </button>
          </div>
        </div>

        {errs.length > 0 ? (
          <ul role="alert" style={{ background: '#fef2f2', color: '#991b1b', padding: '10px 24px' }}>
            {errs.map((msg, idx) => <li key={idx}>{msg}</li>)}
          </ul>
        ) : null}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
          <label>Invoice #<input type="text" value={invNum} onChange={(e) => setInvNum(e.target.value)} /></label>
          <label>
            Currency
            <select value={cur} onChange={(e) => setCur(e.target.value)}>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </label>
          <label>Issue Date<input type="text" value={issueDt} onChange={(e) => setIssueDt(e.target.value)} /></label>
          <label>Due Date<input type="text" value={dueDt} onChange={(e) => setDueDt(e.target.value)} /></label>
          <label>Customer<input type="text" value={custName} onChange={(e) => setCustName(e.target.value)} /></label>
          <label>Email<input type="text" value={custEmail} onChange={(e) => setCustEmail(e.target.value)} /></label>
          <label>Tax ID<input type="text" value={custTax} onChange={(e) => setCustTax(e.target.value)} /></label>
          <label>Shipping (cents)<input type="number" value={ship} onChange={(e) => setShip(Number(e.target.value))} /></label>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr><th>Description</th><th>Qty</th><th>Unit</th><th>Discount</th><th>Tax %</th><th>Net</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {rows.map((it: any, idx: number) => {
              const g = Math.round(Math.max(0, it.quantity || 0) * Math.max(0, it.unitPriceCents || 0));
              const d =
                it.discountMode === 'percent'
                  ? Math.min(g, Math.round((g * Math.min(100, Math.max(0, it.discountValue || 0))) / 100))
                  : Math.min(g, Math.round(Math.max(0, it.discountValue || 0)));
              const tx = Math.round(((g - d) * Math.min(100, Math.max(0, it.taxRatePercent || 0))) / 100);
              return (
                <tr key={it.id || idx}>
                  <td><input type="text" value={it.description} onChange={(e) => { const n = rows.slice(); n[idx] = { ...it, description: e.target.value }; setRows(n); }} /></td>
                  <td><input type="number" value={it.quantity} onChange={(e) => { const n = rows.slice(); n[idx] = { ...it, quantity: Number(e.target.value) }; setRows(n); }} /></td>
                  <td><input type="number" value={it.unitPriceCents} onChange={(e) => { const n = rows.slice(); n[idx] = { ...it, unitPriceCents: Number(e.target.value) }; setRows(n); }} /></td>
                  <td>
                    <select value={it.discountMode} onChange={(e) => { const n = rows.slice(); n[idx] = { ...it, discountMode: e.target.value }; setRows(n); }}>
                      <option value="percent">%</option>
                      <option value="fixed">Cents</option>
                    </select>
                    <input type="number" value={it.discountValue} onChange={(e) => { const n = rows.slice(); n[idx] = { ...it, discountValue: Number(e.target.value) }; setRows(n); }} />
                  </td>
                  <td><input type="number" value={it.taxRatePercent} onChange={(e) => { const n = rows.slice(); n[idx] = { ...it, taxRatePercent: Number(e.target.value) }; setRows(n); }} /></td>
                  <td>{new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format((g - d + tx) / 100)}</td>
                  <td>
                    <button type="button" onClick={() => setRows([...rows, { ...it, id: `${it.id}-cp-${Date.now()}` }])}>Duplicate</button>
                    <button type="button" onClick={() => setRows(rows.filter((_: any, rIdx: number) => rIdx !== idx))}>Remove</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() =>
              setRows([
                ...rows,
                {
                  id: `row-${Date.now()}`,
                  description: 'New Line Item',
                  quantity: 1,
                  unitPriceCents: 2500,
                  discountMode: 'percent',
                  discountValue: 0,
                  taxRatePercent: 8.25,
                },
              ])
            }
          >
            + Add Line Item
          </button>
          <div>
            Quick Total:{' '}
            <strong>{new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(grandTotal / 100)}</strong>
          </div>
          <textarea rows={2} placeholder="Invoice notes..." value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </div>

      {previewOpen ? (
        <div style={{ border: '1px solid #d1d5db', padding: '16px', background: '#f9fafb' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <h3>Invoice #{invNum || 'DRAFT'}</h3>
              <p>Issued: {issueDt} | Due: {dueDt}</p>
            </div>
            <div>
              <strong>{custName || 'Unnamed Recipient'}</strong>
              <div>{custEmail}</div>
              {custTax ? <small>Tax ID: {custTax}</small> : null}
            </div>
          </div>
          <table style={{ width: '100%', marginTop: '12px' }}>
            <thead>
              <tr><th>Item</th><th>Qty</th><th>Unit</th><th>Discount</th><th>Tax</th><th>Total</th></tr>
            </thead>
            <tbody>
              {rows.map((it: any, i: number) => {
                const g = Math.round(Math.max(0, it.quantity || 0) * Math.max(0, it.unitPriceCents || 0));
                const d =
                  it.discountMode === 'percent'
                    ? Math.min(g, Math.round((g * Math.min(100, Math.max(0, it.discountValue || 0))) / 100))
                    : Math.min(g, Math.round(Math.max(0, it.discountValue || 0)));
                const tx = Math.round(((g - d) * Math.min(100, Math.max(0, it.taxRatePercent || 0))) / 100);
                return (
                  <tr key={it.id || i}>
                    <td>{it.description || 'Untitled Item'}</td>
                    <td>{it.quantity}</td>
                    <td>{new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format((it.unitPriceCents || 0) / 100)}</td>
                    <td>-{new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(d / 100)}</td>
                    <td>{new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(tx / 100)}</td>
                    <td>{new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format((g - d + tx) / 100)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ marginTop: '16px', borderTop: '1px solid #d1d5db', paddingTop: '10px' }}>
            <div>Subtotal: {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(grossSub / 100)}</div>
            <div>Discounts: -{new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(discSub / 100)}</div>
            <div>Tax: {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(taxSub / 100)}</div>
            <div>Shipping: {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(shipSafe / 100)}</div>
            <div style={{ fontWeight: 700, fontSize: '1.15rem', marginTop: '6px' }}>
              Amount Due: {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(grandTotal / 100)}
            </div>
          </div>
          {note ? <p style={{ marginTop: '12px', fontSize: '0.85rem' }}>{note}</p> : null}
        </div>
      ) : null}
    </div>
  );
};
