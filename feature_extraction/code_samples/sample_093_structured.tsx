import React, { useMemo, useState } from 'react';

export interface HeaderRow {
  id: string;
  key: string;
  value: string;
  isSecret: boolean;
}

export interface RowError {
  keyError?: string;
  valueError?: string;
}

export interface WebhookHeaderBuilderProps {
  initialRows?: HeaderRow[];
  maxRows?: number;
  onSave: (headers: Record<string, string>) => void;
}

const HEADER_KEY_PATTERN = /^[A-Za-z][A-Za-z0-9-_]{0,63}$/;
const MAX_VALUE_LENGTH = 512;
const RESERVED_KEYS = new Set(['host', 'content-length', 'authorization', 'connection']);

const createEmptyRow = (): HeaderRow => ({
  id: `hdr-${Math.random().toString(36).slice(2, 9)}`,
  key: '',
  value: '',
  isSecret: false,
});

function validateRows(rows: HeaderRow[]): Record<string, RowError> {
  const keyCounts = new Map<string, number>();
  for (const row of rows) {
    const norm = row.key.trim().toLowerCase();
    if (norm) keyCounts.set(norm, (keyCounts.get(norm) ?? 0) + 1);
  }

  const errors: Record<string, RowError> = {};
  for (const row of rows) {
    const trimmedKey = row.key.trim();
    const normKey = trimmedKey.toLowerCase();
    const err: RowError = {};

    if (!trimmedKey) err.keyError = 'Header name is required';
    else if (!HEADER_KEY_PATTERN.test(trimmedKey)) err.keyError = 'Use letters, digits, hyphens, or underscores (max 64 chars)';
    else if (RESERVED_KEYS.has(normKey)) err.keyError = `"${trimmedKey}" is managed automatically`;
    else if ((keyCounts.get(normKey) ?? 0) > 1) err.keyError = 'Duplicate header name';

    if (!row.value.trim()) err.valueError = 'Header value is required';
    else if (row.value.length > MAX_VALUE_LENGTH) err.valueError = `Value cannot exceed ${MAX_VALUE_LENGTH} characters`;

    if (err.keyError || err.valueError) errors[row.id] = err;
  }
  return errors;
}

interface HeaderRowItemProps {
  row: HeaderRow;
  error?: RowError;
  showErrors: boolean;
  onChange: (id: string, patch: Partial<HeaderRow>) => void;
  onRemove: (id: string) => void;
}

const HeaderRowItem: React.FC<HeaderRowItemProps> = ({ row, error, showErrors, onChange, onRemove }) => {
  const keyInvalid = showErrors && Boolean(error?.keyError);
  const valueInvalid = showErrors && Boolean(error?.valueError);

  return (
    <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
        <div>
          <input
            type="text"
            value={row.key}
            placeholder="X-Webhook-Signature"
            aria-label="Header key"
            onChange={(e) => onChange(row.id, { key: e.target.value })}
            className={`w-full rounded border px-2.5 py-1.5 text-sm ${keyInvalid ? 'border-rose-500 bg-rose-50' : 'border-slate-300 bg-white'}`}
          />
          {keyInvalid && <p className="mt-1 text-xs text-rose-600">{error?.keyError}</p>}
        </div>
        <div>
          <input
            type={row.isSecret ? 'password' : 'text'}
            value={row.value}
            placeholder="Header value"
            aria-label="Header value"
            onChange={(e) => onChange(row.id, { value: e.target.value })}
            className={`w-full rounded border px-2.5 py-1.5 text-sm ${valueInvalid ? 'border-rose-500 bg-rose-50' : 'border-slate-300 bg-white'}`}
          />
          {valueInvalid && <p className="mt-1 text-xs text-rose-600">{error?.valueError}</p>}
        </div>
        <div className="flex items-start gap-1.5">
          <button
            type="button"
            onClick={() => onChange(row.id, { isSecret: !row.isSecret })}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            {row.isSecret ? 'Reveal' : 'Mask'}
          </button>
          <button
            type="button"
            onClick={() => onRemove(row.id)}
            aria-label="Remove header row"
            className="rounded border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export const WebhookHeaderBuilder: React.FC<WebhookHeaderBuilderProps> = ({
  initialRows, maxRows = 20, onSave,
}) => {
  const [rows, setRows] = useState<HeaderRow[]>(() => (initialRows?.length ? initialRows : [createEmptyRow()]));
  const [submitted, setSubmitted] = useState(false);

  const errors = useMemo(() => validateRows(rows), [rows]);
  const errorCount = Object.keys(errors).length;

  const updateRow = (id: string, patch: Partial<HeaderRow>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const removeRow = (id: string) =>
    setRows((prev) => prev.filter((row) => row.id !== id));

  const addRow = () => {
    if (rows.length < maxRows) setRows((prev) => [...prev, createEmptyRow()]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (errorCount > 0) return;

    const payload: Record<string, string> = {};
    for (const row of rows) payload[row.key.trim()] = row.value.trim();
    onSave(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Custom Webhook Headers</h3>
          <p className="text-xs text-slate-500">{rows.length} of {maxRows} headers configured</p>
        </div>
        <button
          type="button"
          disabled={rows.length >= maxRows}
          onClick={addRow}
          className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          + Add Header
        </button>
      </div>

      <div className="space-y-2.5">
        {rows.map((row) => (
          <HeaderRowItem
            key={row.id}
            row={row}
            error={errors[row.id]}
            showErrors={submitted}
            onChange={updateRow}
            onRemove={removeRow}
          />
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-xs text-slate-600">
          {submitted && errorCount > 0 ? `${errorCount} row(s) need attention` : 'Ready to apply'}
        </span>
        <button type="submit" className="rounded bg-slate-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-slate-800">
          Save Headers
        </button>
      </div>
    </form>
  );
};
