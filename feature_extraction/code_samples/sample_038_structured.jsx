import React, { useState, useMemo, useCallback } from 'react';

const CHANNELS = [
  { key: 'email', label: 'Email' },
  { key: 'sms', label: 'SMS' },
  { key: 'push', label: 'Push' },
];

const DIGEST_OPTIONS = [
  { value: 'realtime', label: 'Real-time' },
  { value: 'daily', label: 'Daily Digest' },
  { value: 'weekly', label: 'Weekly Summary' },
];

const CATEGORIES = [
  { id: 'security', title: 'Security Alerts', description: 'Login attempts and password updates' },
  { id: 'billing', title: 'Billing & Invoices', description: 'Payment receipts and plan renewals' },
  { id: 'mentions', title: 'Mentions & Replies', description: 'Direct comments and team tags' },
  { id: 'reports', title: 'Scheduled Reports', description: 'Automated analytics exports' },
  { id: 'product', title: 'Product Updates', description: 'Release notes and feature announcements' },
];

function createDefaultMatrix() {
  return {
    digest: 'daily',
    channels: {
      security: { email: true, sms: true, push: true },
      billing: { email: true, sms: false, push: false },
      mentions: { email: true, sms: false, push: true },
      reports: { email: true, sms: false, push: false },
      product: { email: false, sms: false, push: false },
    },
  };
}

function areMatricesEqual(left, right) {
  if (left.digest !== right.digest) return false;
  return CATEGORIES.every(({ id }) =>
    CHANNELS.every(({ key }) => Boolean(left.channels[id]?.[key]) === Boolean(right.channels[id]?.[key]))
  );
}

function usePreferencesDraft(initialPrefs, onSave) {
  const [saved, setSaved] = useState(() => initialPrefs || createDefaultMatrix());
  const [draft, setDraft] = useState(() => initialPrefs || createDefaultMatrix());
  const [isSaving, setIsSaving] = useState(false);

  const isDirty = useMemo(() => !areMatricesEqual(saved, draft), [saved, draft]);

  const toggleCell = useCallback((categoryId, channelKey) => {
    setDraft((prev) => ({
      ...prev,
      channels: {
        ...prev.channels,
        [categoryId]: { ...prev.channels[categoryId], [channelKey]: !prev.channels[categoryId]?.[channelKey] },
      },
    }));
  }, []);

  const toggleColumn = useCallback((channelKey) => {
    setDraft((prev) => {
      const allEnabled = CATEGORIES.every(({ id }) => prev.channels[id]?.[channelKey]);
      const nextChannels = {};
      CATEGORIES.forEach(({ id }) => {
        nextChannels[id] = { ...prev.channels[id], [channelKey]: !allEnabled };
      });
      return { ...prev, channels: nextChannels };
    });
  }, []);

  const setDigest = useCallback((digest) => {
    setDraft((prev) => ({ ...prev, digest }));
  }, []);

  const discard = useCallback(() => setDraft(saved), [saved]);

  const commit = useCallback(async () => {
    setIsSaving(true);
    try {
      await onSave?.(draft);
      setSaved(draft);
    } finally {
      setIsSaving(false);
    }
  }, [draft, onSave]);

  return { draft, isDirty, isSaving, toggleCell, toggleColumn, setDigest, discard, commit };
}

function CategoryRow({ category, values, onToggle }) {
  return (
    <tr className="notif-row">
      <td>
        <div className="notif-title">{category.title}</div>
        <div className="notif-desc">{category.description}</div>
      </td>
      {CHANNELS.map((ch) => (
        <td key={ch.key} className="notif-cell">
          <input
            type="checkbox"
            aria-label={`${category.title} ${ch.label}`}
            checked={Boolean(values?.[ch.key])}
            onChange={() => onToggle(category.id, ch.key)}
          />
        </td>
      ))}
    </tr>
  );
}

function DigestSelector({ value, onChange }) {
  return (
    <fieldset className="digest-group">
      <legend>Digest Frequency</legend>
      <div className="digest-options">
        {DIGEST_OPTIONS.map((opt) => (
          <label key={opt.value} className="digest-option">
            <input type="radio" name="digest-freq" value={opt.value} checked={value === opt.value} onChange={() => onChange(opt.value)} />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function UnsavedChangesBar({ visible, isSaving, onDiscard, onSave }) {
  if (!visible) return null;
  return (
    <div className="unsaved-bar" role="status">
      <span>You have unsaved notification changes</span>
      <div className="unsaved-actions">
        <button type="button" onClick={onDiscard} disabled={isSaving}>Discard</button>
        <button type="button" onClick={onSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>
    </div>
  );
}

export function NotificationPreferencesMatrix({ initialPrefs, onSave }) {
  const { draft, isDirty, isSaving, toggleCell, toggleColumn, setDigest, discard, commit } = usePreferencesDraft(initialPrefs, onSave);

  return (
    <section className="notif-panel">
      <header className="notif-header">
        <h2>Notification Preferences</h2>
        <p>Choose how and when you receive alerts across channels.</p>
      </header>
      <table className="notif-table">
        <thead>
          <tr>
            <th>Alert Category</th>
            {CHANNELS.map((ch) => (
              <th key={ch.key}>
                <button type="button" className="col-toggle" onClick={() => toggleColumn(ch.key)}>
                  {ch.label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CATEGORIES.map((cat) => (
            <CategoryRow key={cat.id} category={cat} values={draft.channels[cat.id]} onToggle={toggleCell} />
          ))}
        </tbody>
      </table>
      <DigestSelector value={draft.digest} onChange={setDigest} />
      <UnsavedChangesBar visible={isDirty} isSaving={isSaving} onDiscard={discard} onSave={commit} />
    </section>
  );
}
