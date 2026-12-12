import React, { useEffect, useMemo, useState } from 'react';

export type AccessPermission = 'view' | 'comment' | 'edit';
export type ExpiryPreset = '1d' | '7d' | '30d' | 'never' | 'custom';

export interface ShareLinkSettings {
  shareUrl: string;
  enabled: boolean;
  permission: AccessPermission;
  requirePasscode: boolean;
  passcode: string;
  expiryPreset: ExpiryPreset;
  customExpiryDate: string;
}

export interface ShareLinkModalProps {
  isOpen: boolean;
  fileName: string;
  initialSettings: ShareLinkSettings;
  onSave: (nextSettings: ShareLinkSettings) => void;
  onClose: () => void;
}

const PERMISSION_OPTIONS: Array<{ value: AccessPermission; label: string; hint: string }> = [
  { value: 'view', label: 'Can view', hint: 'Read and download only' },
  { value: 'comment', label: 'Can comment', hint: 'View and leave feedback' },
  { value: 'edit', label: 'Can edit', hint: 'Modify file contents' },
];

const EXPIRY_OPTIONS: Array<{ value: ExpiryPreset; label: string; days?: number }> = [
  { value: '1d', label: '24 hours', days: 1 },
  { value: '7d', label: '7 days', days: 7 },
  { value: '30d', label: '30 days', days: 30 },
  { value: 'never', label: 'No expiry' },
  { value: 'custom', label: 'Custom date' },
];

function validatePasscode(enabled: boolean, passcode: string): string | null {
  if (!enabled) return null;
  if (passcode.trim().length < 4) return 'Passcode must be at least 4 characters.';
  if (!/^[A-Za-z0-9-]+$/.test(passcode)) return 'Use only letters, numbers, or hyphens.';
  return null;
}

function formatExpiryPreview(preset: ExpiryPreset, customDate: string): string {
  if (preset === 'never') return 'Link stays active until revoked.';
  if (preset === 'custom') return customDate ? `Expires on ${customDate}` : 'Select an expiration date.';
  const option = EXPIRY_OPTIONS.find((item) => item.value === preset);
  const target = new Date(Date.now() + (option?.days ?? 7) * 86_400_000);
  return `Expires on ${target.toISOString().slice(0, 10)}`;
}

const CopyUrlRow: React.FC<{ url: string; disabled: boolean }> = ({ url, disabled }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    if (disabled) return;
    await navigator.clipboard?.writeText(url);
    setCopied(true);
  };

  return (
    <div className="flex items-center gap-2">
      <input type="text" readOnly value={url} disabled={disabled} className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 disabled:opacity-50" />
      <button type="button" disabled={disabled} onClick={handleCopy} className="shrink-0 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40">
        {copied ? 'Copied' : 'Copy link'}
      </button>
    </div>
  );
};

export const ShareLinkSettingsModal: React.FC<ShareLinkModalProps> = ({ isOpen, fileName, initialSettings, onSave, onClose }) => {
  const [draft, setDraft] = useState<ShareLinkSettings>(initialSettings);

  useEffect(() => {
    setDraft(initialSettings);
  }, [initialSettings, isOpen]);

  const passcodeError = useMemo(() => validatePasscode(draft.requirePasscode, draft.passcode), [draft.requirePasscode, draft.passcode]);
  const expiryPreview = useMemo(() => formatExpiryPreview(draft.expiryPreset, draft.customExpiryDate), [draft.expiryPreset, draft.customExpiryDate]);

  if (!isOpen) return null;

  const canSave = !draft.enabled || (!passcodeError && (draft.expiryPreset !== 'custom' || Boolean(draft.customExpiryDate)));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (canSave) onSave(draft);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Share settings</h2>
            <p className="text-xs text-slate-500">{fileName}</p>
          </div>
          <button type="button" onClick={onClose} className="text-xs font-medium text-slate-500 hover:text-slate-800">Close</button>
        </div>

        <label className="mb-4 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <span className="font-medium text-slate-800">Enable shared link</span>
          <input type="checkbox" checked={draft.enabled} onChange={(e) => setDraft((prev) => ({ ...prev, enabled: e.target.checked }))} />
        </label>

        <div className="space-y-4">
          <CopyUrlRow url={draft.shareUrl} disabled={!draft.enabled} />

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Access permission</label>
            <select disabled={!draft.enabled} value={draft.permission} onChange={(e) => setDraft((prev) => ({ ...prev, permission: e.target.value as AccessPermission }))} className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm disabled:opacity-50">
              {PERMISSION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label} — {opt.hint}</option>
              ))}
            </select>
          </div>

          <div className="rounded-lg border border-slate-200 p-3">
            <label className="flex items-center justify-between text-xs font-medium text-slate-800">
              <span>Require passcode</span>
              <input type="checkbox" disabled={!draft.enabled} checked={draft.requirePasscode} onChange={(e) => setDraft((prev) => ({ ...prev, requirePasscode: e.target.checked }))} />
            </label>
            {draft.requirePasscode && (
              <div className="mt-2">
                <input type="text" disabled={!draft.enabled} value={draft.passcode} placeholder="Enter 4+ character passcode" onChange={(e) => setDraft((prev) => ({ ...prev, passcode: e.target.value }))} className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs" />
                {passcodeError && <p className="mt-1 text-xs text-rose-600">{passcodeError}</p>}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Link expiration</label>
            <div className="flex flex-wrap gap-1.5">
              {EXPIRY_OPTIONS.map((opt) => (
                <button key={opt.value} type="button" disabled={!draft.enabled} onClick={() => setDraft((prev) => ({ ...prev, expiryPreset: opt.value }))} className={`rounded-md border px-2.5 py-1 text-xs ${draft.expiryPreset === opt.value ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
                  {opt.label}
                </button>
              ))}
            </div>
            {draft.expiryPreset === 'custom' && (
              <input type="date" disabled={!draft.enabled} value={draft.customExpiryDate} onChange={(e) => setDraft((prev) => ({ ...prev, customExpiryDate: e.target.value }))} className="mt-2 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs" />
            )}
            <p className="mt-1.5 text-xs text-slate-500">{expiryPreview}</p>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700">Cancel</button>
          <button type="submit" disabled={!canSave} className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40">Save changes</button>
        </div>
      </form>
    </div>
  );
};
