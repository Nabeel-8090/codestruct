import React, { useMemo, useState } from 'react';

export type DiscountMode = 'percent' | 'fixed';
export type InvoiceCurrency = 'USD' | 'EUR' | 'GBP';

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPriceCents: number;
  discountMode: DiscountMode;
  discountValue: number;
  taxRatePercent: number;
}

export interface InvoiceParty {
  companyName: string;
  contactEmail: string;
  taxId?: string;
}

export interface InvoiceDraft {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: InvoiceCurrency;
  customer: InvoiceParty;
  items: InvoiceLineItem[];
  shippingCents: number;
  notes: string;
}

export interface LineBreakdown {
  grossCents: number;
  discountCents: number;
  taxableCents: number;
  taxCents: number;
  netCents: number;
}

export interface InvoiceTotals {
  grossSubtotalCents: number;
  totalDiscountCents: number;
  totalTaxCents: number;
  shippingCents: number;
  grandTotalCents: number;
}

export interface PaymentInvoiceEditorProps {
  initialDraft: InvoiceDraft;
  onSaveDraft?: (draft: InvoiceDraft, totals: InvoiceTotals) => void;
  onSendInvoice?: (draft: InvoiceDraft, totals: InvoiceTotals) => Promise<void> | void;
}

const formatMoney = (cents: number, currency: InvoiceCurrency): string =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 2 }).format(cents / 100);

const clampNonNegative = (value: number): number => (Number.isFinite(value) ? Math.max(0, value) : 0);

const computeLineBreakdown = (item: InvoiceLineItem): LineBreakdown => {
  const grossCents = Math.round(clampNonNegative(item.quantity) * clampNonNegative(item.unitPriceCents));
  const rawDiscount =
    item.discountMode === 'percent'
      ? Math.round((grossCents * Math.min(100, clampNonNegative(item.discountValue))) / 100)
      : Math.round(clampNonNegative(item.discountValue));
  const discountCents = Math.min(grossCents, rawDiscount);
  const taxableCents = grossCents - discountCents;
  const taxCents = Math.round((taxableCents * Math.min(100, clampNonNegative(item.taxRatePercent))) / 100);
  return { grossCents, discountCents, taxableCents, taxCents, netCents: taxableCents + taxCents };
};

const computeInvoiceTotals = (draft: InvoiceDraft): InvoiceTotals => {
  const acc = draft.items.reduce(
    (sum, item) => {
      const line = computeLineBreakdown(item);
      sum.grossSubtotalCents += line.grossCents;
      sum.totalDiscountCents += line.discountCents;
      sum.totalTaxCents += line.taxCents;
      return sum;
    },
    { grossSubtotalCents: 0, totalDiscountCents: 0, totalTaxCents: 0 }
  );
  const shippingCents = clampNonNegative(draft.shippingCents);
  return {
    ...acc,
    shippingCents,
    grandTotalCents: acc.grossSubtotalCents - acc.totalDiscountCents + acc.totalTaxCents + shippingCents,
  };
};

const validateDraft = (draft: InvoiceDraft): string[] => {
  const issues: string[] = [];
  if (!draft.invoiceNumber.trim()) issues.push('Invoice number is required.');
  if (!draft.customer.companyName.trim()) issues.push('Customer company name is required.');
  if (draft.items.length === 0) issues.push('Add at least one line item.');
  draft.items.forEach((item, index) => {
    if (!item.description.trim()) issues.push(`Line ${index + 1}: description is empty.`);
    if (item.quantity <= 0) issues.push(`Line ${index + 1}: quantity must exceed zero.`);
  });
  return issues;
};

const LineItemRow: React.FC<{
  item: InvoiceLineItem;
  currency: InvoiceCurrency;
  onChange: (id: string, patch: Partial<InvoiceLineItem>) => void;
  onRemove: (id: string) => void;
  onDuplicate: (id: string) => void;
}> = ({ item, currency, onChange, onRemove, onDuplicate }) => {
  const breakdown = computeLineBreakdown(item);
  return (
    <tr className="invoice-editor-row">
      <td>
        <input type="text" aria-label="Line description" value={item.description} onChange={(e) => onChange(item.id, { description: e.target.value })} />
      </td>
      <td>
        <input type="number" min={1} aria-label="Line quantity" value={item.quantity} onChange={(e) => onChange(item.id, { quantity: Number(e.target.value) })} />
      </td>
      <td>
        <input type="number" min={0} step={100} aria-label="Unit price cents" value={item.unitPriceCents} onChange={(e) => onChange(item.id, { unitPriceCents: Number(e.target.value) })} />
      </td>
      <td>
        <select aria-label="Discount mode" value={item.discountMode} onChange={(e) => onChange(item.id, { discountMode: e.target.value as DiscountMode })}>
          <option value="percent">%</option>
          <option value="fixed">Cents</option>
        </select>
        <input type="number" min={0} aria-label="Discount value" value={item.discountValue} onChange={(e) => onChange(item.id, { discountValue: Number(e.target.value) })} />
      </td>
      <td>
        <input type="number" min={0} max={100} step={0.5} aria-label="Tax rate percent" value={item.taxRatePercent} onChange={(e) => onChange(item.id, { taxRatePercent: Number(e.target.value) })} />
      </td>
      <td className="invoice-line-total">{formatMoney(breakdown.netCents, currency)}</td>
      <td>
        <button type="button" onClick={() => onDuplicate(item.id)}>Duplicate</button>
        <button type="button" onClick={() => onRemove(item.id)}>Remove</button>
      </td>
    </tr>
  );
};

const InvoicePreviewPane: React.FC<{ draft: InvoiceDraft; totals: InvoiceTotals }> = ({ draft, totals }) => (
  <article className="invoice-preview-pane" aria-label="Invoice Preview">
    <header className="invoice-preview-header">
      <div>
        <h3>Invoice #{draft.invoiceNumber || 'DRAFT'}</h3>
        <p>Issued: {draft.issueDate} | Due: {draft.dueDate}</p>
      </div>
      <div className="invoice-preview-customer">
        <strong>{draft.customer.companyName || 'Unnamed Recipient'}</strong>
        <div>{draft.customer.contactEmail}</div>
        {draft.customer.taxId && <small>Tax ID: {draft.customer.taxId}</small>}
      </div>
    </header>
    <table className="invoice-preview-table">
      <thead>
        <tr>
          <th>Item</th>
          <th>Qty</th>
          <th>Unit</th>
          <th>Discount</th>
          <th>Tax</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        {draft.items.map((item) => {
          const line = computeLineBreakdown(item);
          return (
            <tr key={item.id}>
              <td>{item.description || 'Untitled Item'}</td>
              <td>{item.quantity}</td>
              <td>{formatMoney(item.unitPriceCents, draft.currency)}</td>
              <td>-{formatMoney(line.discountCents, draft.currency)}</td>
              <td>{formatMoney(line.taxCents, draft.currency)}</td>
              <td>{formatMoney(line.netCents, draft.currency)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
    <dl className="invoice-preview-summary">
      <div><dt>Subtotal</dt><dd>{formatMoney(totals.grossSubtotalCents, draft.currency)}</dd></div>
      <div><dt>Discounts</dt><dd>-{formatMoney(totals.totalDiscountCents, draft.currency)}</dd></div>
      <div><dt>Tax</dt><dd>{formatMoney(totals.totalTaxCents, draft.currency)}</dd></div>
      <div><dt>Shipping</dt><dd>{formatMoney(totals.shippingCents, draft.currency)}</dd></div>
      <div className="invoice-grand-total"><dt>Amount Due</dt><dd>{formatMoney(totals.grandTotalCents, draft.currency)}</dd></div>
    </dl>
    {draft.notes && <footer className="invoice-preview-notes">{draft.notes}</footer>}
  </article>
);

export const PaymentInvoiceEditor: React.FC<PaymentInvoiceEditorProps> = ({
  initialDraft,
  onSaveDraft,
  onSendInvoice,
}) => {
  const [draft, setDraft] = useState<InvoiceDraft>(initialDraft);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [isSending, setIsSending] = useState<boolean>(false);

  const totals = useMemo(() => computeInvoiceTotals(draft), [draft]);
  const validationIssues = useMemo(() => validateDraft(draft), [draft]);

  const updateLineItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addLineItem = () => {
    const newItem: InvoiceLineItem = {
      id: `item-${Date.now()}`,
      description: 'New Line Item',
      quantity: 1,
      unitPriceCents: 2500,
      discountMode: 'percent',
      discountValue: 0,
      taxRatePercent: 8.25,
    };
    setDraft((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const duplicateLineItem = (id: string) => {
    setDraft((prev) => {
      const target = prev.items.find((item) => item.id === id);
      return target ? { ...prev, items: [...prev.items, { ...target, id: `${target.id}-cp-${Date.now()}` }] } : prev;
    });
  };

  const removeLineItem = (id: string) => {
    setDraft((prev) => ({ ...prev, items: prev.items.filter((item) => item.id !== id) }));
  };

  const handleSend = async () => {
    if (validationIssues.length > 0 || !onSendInvoice) return;
    setIsSending(true);
    try {
      await onSendInvoice(draft, totals);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="payment-invoice-workspace">
      <div className="payment-invoice-controls">
        <header className="payment-invoice-toolbar">
          <h2>Invoice Editor</h2>
          <div className="payment-invoice-actions">
            <button type="button" onClick={() => setShowPreview((v) => !v)}>{showPreview ? 'Hide Preview' : 'Show Preview'}</button>
            <button type="button" onClick={() => onSaveDraft?.(draft, totals)}>Save Draft</button>
            <button type="button" disabled={validationIssues.length > 0 || isSending} onClick={() => void handleSend()}>
              {isSending ? 'Sending...' : 'Send Invoice'}
            </button>
          </div>
        </header>
        {validationIssues.length > 0 && (
          <ul className="invoice-validation-list" role="alert">
            {validationIssues.map((issue) => <li key={issue}>{issue}</li>)}
          </ul>
        )}
        <div className="invoice-meta-grid">
          <label>Invoice #<input type="text" value={draft.invoiceNumber} onChange={(e) => setDraft((p) => ({ ...p, invoiceNumber: e.target.value }))} /></label>
          <label>
            Currency
            <select value={draft.currency} onChange={(e) => setDraft((p) => ({ ...p, currency: e.target.value as InvoiceCurrency }))}>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </label>
          <label>Customer<input type="text" value={draft.customer.companyName} onChange={(e) => setDraft((p) => ({ ...p, customer: { ...p.customer, companyName: e.target.value } }))} /></label>
          <label>Shipping (cents)<input type="number" min={0} value={draft.shippingCents} onChange={(e) => setDraft((p) => ({ ...p, shippingCents: Number(e.target.value) }))} /></label>
        </div>
        <table className="invoice-editor-table">
          <thead>
            <tr><th>Description</th><th>Qty</th><th>Unit (cents)</th><th>Discount</th><th>Tax %</th><th>Net</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {draft.items.map((item) => (
              <LineItemRow key={item.id} item={item} currency={draft.currency} onChange={updateLineItem} onRemove={removeLineItem} onDuplicate={duplicateLineItem} />
            ))}
          </tbody>
        </table>
        <button type="button" className="add-line-item-btn" onClick={addLineItem}>+ Add Line Item</button>
      </div>
      {showPreview && <InvoicePreviewPane draft={draft} totals={totals} />}
    </section>
  );
};
