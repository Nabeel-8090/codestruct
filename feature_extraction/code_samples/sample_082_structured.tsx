import React, { useEffect, useState } from 'react';

export type ApiScopeId = 'users:read' | 'users:write' | 'billing:read' | 'keys:manage';

export interface ApiScopeOption {
  id: ApiScopeId;
  label: string;
  description: string;
}

export interface GeneratedKeyRecord {
  id: string;
  name: string;
  rawSecret: string;
  scopes: ApiScopeId[];
  expiresInDays: number;
  createdAtLabel: string;
}

export interface ApiKeyPanelProps {
  userName: string;
  existingKeys: GeneratedKeyRecord[];
  onCreateKey: (label: string, scopes: ApiScopeId[], expiresInDays: number) => GeneratedKeyRecord;
  onRevokeKey: (keyId: string) => void;
}

const SCOPE_OPTIONS: readonly ApiScopeOption[] = [
  { id: 'users:read', label: 'Read Users', description: 'View directory profiles and roles' },
  { id: 'users:write', label: 'Write Users', description: 'Invite, update, and suspend users' },
  { id: 'billing:read', label: 'Read Billing', description: 'Access invoices and plan usage' },
  { id: 'keys:manage', label: 'Manage Keys', description: 'Create and revoke service tokens' },
];

const EXPIRATION_OPTIONS: readonly number[] = [7, 30, 90, 365];

export function maskSecretValue(secret: string): string {
  if (secret.length <= 10) {
    return '*'.repeat(secret.length);
  }
  return `${secret.slice(0, 6)}${'*'.repeat(12)}${secret.slice(-4)}`;
}

const ScopeSelector: React.FC<{
  selectedScopes: ApiScopeId[];
  onToggleScope: (scopeId: ApiScopeId) => void;
}> = ({ selectedScopes, onToggleScope }) => (
  <fieldset className="scope-fieldset">
    <legend>Permissions</legend>
    <div className="scope-grid">
      {SCOPE_OPTIONS.map((scope) => (
        <label key={scope.id} className="scope-option">
          <input
            type="checkbox"
            checked={selectedScopes.includes(scope.id)}
            onChange={() => onToggleScope(scope.id)}
          />
          <span>
            <strong>{scope.label}</strong>
            <small>{scope.description}</small>
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

const MaskedCopyRow: React.FC<{
  record: GeneratedKeyRecord;
  onRevoke: (id: string) => void;
}> = ({ record, onRevoke }) => {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timerId = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timerId);
  }, [copied]);

  const handleCopy = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(record.rawSecret);
    }
    setCopied(true);
  };

  return (
    <li className="key-record-row">
      <div className="key-record-meta">
        <strong>{record.name}</strong>
        <span>{record.scopes.join(', ')}</span>
        <small>Expires in {record.expiresInDays}d · Created {record.createdAtLabel}</small>
      </div>
      <div className="key-record-actions">
        <code className="key-secret-box">
          {revealed ? record.rawSecret : maskSecretValue(record.rawSecret)}
        </code>
        <button type="button" onClick={() => setRevealed((prev) => !prev)}>
          {revealed ? 'Hide' : 'Reveal'}
        </button>
        <button type="button" onClick={handleCopy}>{copied ? 'Copied' : 'Copy'}</button>
        <button type="button" onClick={() => onRevoke(record.id)}>Revoke</button>
      </div>
    </li>
  );
};

export const ApiKeyGeneratorPanel: React.FC<ApiKeyPanelProps> = ({
  userName,
  existingKeys,
  onCreateKey,
  onRevokeKey,
}) => {
  const [keyLabel, setKeyLabel] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<ApiScopeId[]>(['users:read']);
  const [expiresInDays, setExpiresInDays] = useState<number>(30);
  const [latestKey, setLatestKey] = useState<GeneratedKeyRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleToggleScope = (scopeId: ApiScopeId) => {
    setSelectedScopes((prev) =>
      prev.includes(scopeId) ? prev.filter((item) => item !== scopeId) : [...prev, scopeId]
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = keyLabel.trim();
    if (!trimmed) {
      setFormError('Enter a descriptive key name.');
      return;
    }
    if (selectedScopes.length === 0) {
      setFormError('Select at least one permission scope.');
      return;
    }
    setLatestKey(onCreateKey(trimmed, selectedScopes, expiresInDays));
    setKeyLabel('');
    setFormError(null);
  };

  return (
    <section className="api-key-panel">
      <header><h2>API Keys for {userName}</h2></header>
      <form onSubmit={handleSubmit} className="api-key-form">
        <div className="form-row">
          <label htmlFor="api-key-label">Key Label</label>
          <input id="api-key-label" type="text" value={keyLabel} onChange={(e) => setKeyLabel(e.target.value)} placeholder="e.g. CI Deploy Token" />
        </div>
        <div className="form-row">
          <label htmlFor="api-key-expiry">Expiration</label>
          <select id="api-key-expiry" value={expiresInDays} onChange={(e) => setExpiresInDays(Number(e.target.value))}>
            {EXPIRATION_OPTIONS.map((days) => <option key={days} value={days}>{days} days</option>)}
          </select>
        </div>
        <ScopeSelector selectedScopes={selectedScopes} onToggleScope={handleToggleScope} />
        {formError && <p role="alert" className="form-error">{formError}</p>}
        <button type="submit">Generate API Key</button>
      </form>
      {latestKey && (
        <div className="latest-key-banner">
          <span>New key ready — copy and store it safely:</span>
          <ul><MaskedCopyRow record={latestKey} onRevoke={onRevokeKey} /></ul>
        </div>
      )}
      <ul className="key-list">
        {existingKeys.map((item) => <MaskedCopyRow key={item.id} record={item} onRevoke={onRevokeKey} />)}
      </ul>
    </section>
  );
};
