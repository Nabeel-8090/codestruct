import React, { useState } from 'react';

export const WebhookHeaderBuilder = (props: any) => {
  const [rows, setRows] = useState<any[]>(
    props.initialRows && props.initialRows.length > 0
      ? props.initialRows
      : [{ id: 'row-0', key: '', value: '', isSecret: false }],
  );
  const [didSubmit, setDidSubmit] = useState<boolean>(false);
  const [formBanner, setFormBanner] = useState<string>('');

  const limit = props.maxRows ? props.maxRows : 20;

  const handleKeyEdit = (idx: number, val: string) => {
    const copy = rows.slice();
    copy[idx] = { ...copy[idx], key: val };
    setRows(copy);
    if (formBanner) setFormBanner('');
  };

  const handleValEdit = (idx: number, val: string) => {
    const copy = rows.slice();
    copy[idx] = { ...copy[idx], value: val };
    setRows(copy);
    if (formBanner) setFormBanner('');
  };

  const handleToggleSecret = (idx: number) => {
    const copy = rows.slice();
    copy[idx] = { ...copy[idx], isSecret: !copy[idx].isSecret };
    setRows(copy);
  };

  const handleDeleteRow = (idx: number) => {
    const next: any[] = [];
    for (let i = 0; i < rows.length; i++) {
      if (i !== idx) next.push(rows[i]);
    }
    setRows(next);
  };

  const handleSave = (e: any) => {
    e.preventDefault();
    setDidSubmit(true);
    let invalidCount = 0;
    const out: any = {};

    for (let i = 0; i < rows.length; i++) {
      const k = (rows[i].key || '').trim();
      const v = rows[i].value || '';
      const lower = k.toLowerCase();
      let dup = false;
      for (let j = 0; j < rows.length; j++) {
        if (i !== j && (rows[j].key || '').trim().toLowerCase() === lower && lower !== '') {
          dup = true;
        }
      }
      if (
        !k ||
        !/^[A-Za-z][A-Za-z0-9-_]{0,63}$/.test(k) ||
        lower === 'host' ||
        lower === 'content-length' ||
        lower === 'authorization' ||
        lower === 'connection' ||
        dup ||
        !v.trim() ||
        v.length > 512
      ) {
        invalidCount++;
      } else {
        out[k] = v.trim();
      }
    }

    if (invalidCount > 0) {
      setFormBanner(`${invalidCount} row(s) need attention`);
      return;
    }
    setFormBanner('');
    if (props.onSave) props.onSave(out);
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Custom Webhook Headers</h3>
          <p className="text-xs text-slate-500">
            {rows.length} of {limit} headers configured
          </p>
        </div>
        <button
          type="button"
          disabled={rows.length >= limit}
          onClick={() => {
            if (rows.length < limit) {
              setRows([...rows, { id: `row-${Date.now()}-${rows.length}`, key: '', value: '', isSecret: false }]);
            }
          }}
          className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          + Add Header
        </button>
      </div>

      <div className="space-y-2.5">
        {rows.map((r: any, idx: number) => {
          const k = (r.key || '').trim();
          const lower = k.toLowerCase();
          const hasDup =
            lower !== '' &&
            rows.filter((other: any) => (other.key || '').trim().toLowerCase() === lower).length > 1;
          const kErr = !didSubmit
            ? ''
            : !k
              ? 'Header name is required'
              : !/^[A-Za-z][A-Za-z0-9-_]{0,63}$/.test(k)
                ? 'Use letters, digits, hyphens, or underscores (max 64 chars)'
                : lower === 'host' || lower === 'content-length' || lower === 'authorization' || lower === 'connection'
                  ? `"${k}" is managed automatically`
                  : hasDup
                    ? 'Duplicate header name'
                    : '';
          const vErr = !didSubmit
            ? ''
            : !(r.value || '').trim()
              ? 'Header value is required'
              : (r.value || '').length > 512
                ? 'Value cannot exceed 512 characters'
                : '';

          return (
            <div key={r.id || idx} className="rounded-md border border-slate-200 bg-slate-50/70 p-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
                <div>
                  <input
                    type="text"
                    value={r.key}
                    placeholder="X-Webhook-Signature"
                    onChange={(e) => handleKeyEdit(idx, e.target.value)}
                    className={`w-full rounded border px-2.5 py-1.5 text-sm ${kErr ? 'border-rose-500 bg-rose-50' : 'border-slate-300 bg-white'}`}
                  />
                  {kErr && <p className="mt-1 text-xs text-rose-600">{kErr}</p>}
                </div>
                <div>
                  <input
                    type={r.isSecret ? 'password' : 'text'}
                    value={r.value}
                    placeholder="Header value"
                    onChange={(e) => handleValEdit(idx, e.target.value)}
                    className={`w-full rounded border px-2.5 py-1.5 text-sm ${vErr ? 'border-rose-500 bg-rose-50' : 'border-slate-300 bg-white'}`}
                  />
                  {vErr && <p className="mt-1 text-xs text-rose-600">{vErr}</p>}
                </div>
                <div className="flex items-start gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleSecret(idx)}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {r.isSecret ? 'Reveal' : 'Mask'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRow(idx)}
                    className="rounded border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-xs text-slate-600">{formBanner ? formBanner : 'Ready to apply'}</span>
        <button type="submit" className="rounded bg-slate-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-slate-800">
          Save Headers
        </button>
      </div>
    </form>
  );
};
