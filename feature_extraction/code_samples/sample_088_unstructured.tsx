import React, { useEffect, useState } from 'react';

export const ShareLinkSettingsModal = (props: any) => {
  const init = props.initialSettings || {};
  const [enabled, setEnabled] = useState<boolean>(Boolean(init.enabled));
  const [perm, setPerm] = useState<any>(init.permission || 'view');
  const [needCode, setNeedCode] = useState<boolean>(Boolean(init.requirePasscode));
  const [code, setCode] = useState<string>(init.passcode || '');
  const [preset, setPreset] = useState<string>(init.expiryPreset || '7d');
  const [customDate, setCustomDate] = useState<string>(init.customExpiryDate || '');
  const [copied, setCopied] = useState<boolean>(false);
  const [err, setErr] = useState<string>('');

  useEffect(() => {
    setEnabled(Boolean(init.enabled));
    setPerm(init.permission || 'view');
    setNeedCode(Boolean(init.requirePasscode));
    setCode(init.passcode || '');
    setPreset(init.expiryPreset || '7d');
    setCustomDate(init.customExpiryDate || '');
    setErr('');
  }, [props.isOpen, props.initialSettings]);

  if (!props.isOpen) return null;

  const doCopy = () => {
    if (!enabled) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(init.shareUrl || '');
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSave = (e: any) => {
    e.preventDefault();
    if (enabled && needCode) {
      if (code.trim().length < 4) {
        setErr('Passcode must be at least 4 characters.');
        return;
      }
      if (!/^[A-Za-z0-9-]+$/.test(code)) {
        setErr('Use only letters, numbers, or hyphens.');
        return;
      }
    }
    if (enabled && preset === 'custom' && !customDate) {
      setErr('Select an expiration date.');
      return;
    }
    setErr('');
    props.onSave({
      shareUrl: init.shareUrl || '',
      enabled,
      permission: perm,
      requirePasscode: needCode,
      passcode: code,
      expiryPreset: preset,
      customExpiryDate: customDate,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <form onSubmit={handleSave} className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Share settings</h2>
            <p className="text-xs text-slate-500">{props.fileName}</p>
          </div>
          <button type="button" onClick={props.onClose} className="text-xs font-medium text-slate-500">
            Close
          </button>
        </div>

        <label className="mb-4 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <span className="font-medium text-slate-800">Enable shared link</span>
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        </label>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <input type="text" readOnly value={init.shareUrl || ''} disabled={!enabled} className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs" />
            <button type="button" disabled={!enabled} onClick={doCopy} className="shrink-0 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40">
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Access permission</label>
            <select disabled={!enabled} value={perm} onChange={(e) => setPerm(e.target.value)} className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm">
              <option value="view">Can view — Read and download only</option>
              <option value="comment">Can comment — View and leave feedback</option>
              <option value="edit">Can edit — Modify file contents</option>
            </select>
          </div>

          <div className="rounded-lg border border-slate-200 p-3">
            <label className="flex items-center justify-between text-xs font-medium text-slate-800">
              <span>Require passcode</span>
              <input type="checkbox" disabled={!enabled} checked={needCode} onChange={(e) => setNeedCode(e.target.checked)} />
            </label>
            {needCode ? (
              <div className="mt-2">
                <input type="text" disabled={!enabled} value={code} placeholder="Enter 4+ character passcode" onChange={(e) => setCode(e.target.value)} className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs" />
              </div>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Link expiration</label>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" disabled={!enabled} onClick={() => setPreset('1d')} className={`rounded-md border px-2.5 py-1 text-xs ${preset === '1d' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>24 hours</button>
              <button type="button" disabled={!enabled} onClick={() => setPreset('7d')} className={`rounded-md border px-2.5 py-1 text-xs ${preset === '7d' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>7 days</button>
              <button type="button" disabled={!enabled} onClick={() => setPreset('30d')} className={`rounded-md border px-2.5 py-1 text-xs ${preset === '30d' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>30 days</button>
              <button type="button" disabled={!enabled} onClick={() => setPreset('never')} className={`rounded-md border px-2.5 py-1 text-xs ${preset === 'never' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>No expiry</button>
              <button type="button" disabled={!enabled} onClick={() => setPreset('custom')} className={`rounded-md border px-2.5 py-1 text-xs ${preset === 'custom' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>Custom date</button>
            </div>
            {preset === 'custom' ? (
              <input type="date" disabled={!enabled} value={customDate} onChange={(e) => setCustomDate(e.target.value)} className="mt-2 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs" />
            ) : null}
            <p className="mt-1.5 text-xs text-slate-500">
              {preset === 'never'
                ? 'Link stays active until revoked.'
                : preset === 'custom'
                  ? customDate
                    ? `Expires on ${customDate}`
                    : 'Select an expiration date.'
                  : `Expires on ${new Date(Date.now() + (preset === '1d' ? 86400000 : preset === '7d' ? 604800000 : 2592000000)).toISOString().slice(0, 10)}`}
            </p>
          </div>
          {err ? <p className="text-xs text-rose-600">{err}</p> : null}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={props.onClose} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700">Cancel</button>
          <button type="submit" className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white">Save changes</button>
        </div>
      </form>
    </div>
  );
};
