import React, { useState } from 'react';

export const ApiKeyGeneratorPanel = (props: any) => {
  const [label, setLabel] = useState('');
  const [days, setDays] = useState<any>(30);
  const [scopes, setScopes] = useState<any[]>(['users:read']);
  const [err, setErr] = useState<any>('');
  const [newKey, setNewKey] = useState<any>(null);
  const [revealedIds, setRevealedIds] = useState<any>({});
  const [copiedId, setCopiedId] = useState<any>('');

  const toggleScope = (s: string) => {
    if (scopes.indexOf(s) >= 0) {
      const next: any[] = [];
      for (let i = 0; i < scopes.length; i++) {
        if (scopes[i] !== s) next.push(scopes[i]);
      }
      setScopes(next);
    } else {
      setScopes([...scopes, s]);
    }
  };

  const onGenerate = (e: any) => {
    e.preventDefault();
    if (!label || label.trim().length < 1) {
      setErr('Enter a descriptive key name.');
      return;
    }
    if (scopes.length === 0) {
      setErr('Select at least one permission scope.');
      return;
    }
    setErr('');
    const res = props.onCreateKey(label.trim(), scopes, Number(days) || 30);
    setNewKey(res);
    setLabel('');
  };

  const copySecret = (id: string, val: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(val);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 2000);
  };

  const keys: any[] = Array.isArray(props.existingKeys) ? props.existingKeys : [];

  return (
    <section className="api-key-panel">
      <h2>API Keys for {props.userName || props.user || 'Account'}</h2>
      <form onSubmit={onGenerate}>
        <div>
          <label>Key Label</label>
          <input
            type="text"
            value={label}
            onChange={(e: any) => setLabel(e.target.value)}
            placeholder="e.g. CI Deploy Token"
          />
        </div>
        <div>
          <label>Expiration</label>
          <select value={days} onChange={(e: any) => setDays(e.target.value)}>
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
            <option value={90}>90 days</option>
            <option value={365}>365 days</option>
          </select>
        </div>
        <fieldset>
          <legend>Permissions</legend>
          <label>
            <input type="checkbox" checked={scopes.includes('users:read')} onChange={() => toggleScope('users:read')} />
            <strong>Read Users</strong>
            <small>View directory profiles and roles</small>
          </label>
          <label>
            <input type="checkbox" checked={scopes.includes('users:write')} onChange={() => toggleScope('users:write')} />
            <strong>Write Users</strong>
            <small>Invite, update, and suspend users</small>
          </label>
          <label>
            <input type="checkbox" checked={scopes.includes('billing:read')} onChange={() => toggleScope('billing:read')} />
            <strong>Read Billing</strong>
            <small>Access invoices and plan usage</small>
          </label>
          <label>
            <input type="checkbox" checked={scopes.includes('keys:manage')} onChange={() => toggleScope('keys:manage')} />
            <strong>Manage Keys</strong>
            <small>Create and revoke service tokens</small>
          </label>
        </fieldset>
        {err ? <p role="alert">{err}</p> : null}
        <button type="submit">Generate API Key</button>
      </form>

      {newKey ? (
        <div className="latest-key-banner">
          <span>New key ready — copy and store it safely:</span>
          <div className="key-record-row">
            <strong>{newKey.name}</strong>
            <code>
              {revealedIds[newKey.id]
                ? newKey.rawSecret
                : newKey.rawSecret.length <= 10
                  ? '**********'
                  : newKey.rawSecret.slice(0, 6) + '************' + newKey.rawSecret.slice(-4)}
            </code>
            <button
              type="button"
              onClick={() => setRevealedIds({ ...revealedIds, [newKey.id]: !revealedIds[newKey.id] })}
            >
              {revealedIds[newKey.id] ? 'Hide' : 'Reveal'}
            </button>
            <button type="button" onClick={() => copySecret(newKey.id, newKey.rawSecret)}>
              {copiedId === newKey.id ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      ) : null}

      <ul className="key-list">
        {keys.map((k: any, idx: number) => (
          <li key={k.id || idx} className="key-record-row">
            <div>
              <strong>{k.name}</strong>
              <span>{Array.isArray(k.scopes) ? k.scopes.join(', ') : ''}</span>
              <small>Expires in {k.expiresInDays}d · Created {k.createdAtLabel}</small>
            </div>
            <div>
              <code>
                {revealedIds[k.id]
                  ? k.rawSecret
                  : k.rawSecret && k.rawSecret.length > 10
                    ? k.rawSecret.slice(0, 6) + '************' + k.rawSecret.slice(-4)
                    : '**********'}
              </code>
              <button
                type="button"
                onClick={() => setRevealedIds({ ...revealedIds, [k.id]: !revealedIds[k.id] })}
              >
                {revealedIds[k.id] ? 'Hide' : 'Reveal'}
              </button>
              <button type="button" onClick={() => copySecret(k.id, k.rawSecret)}>
                {copiedId === k.id ? 'Copied' : 'Copy'}
              </button>
              <button type="button" onClick={() => props.onRevokeKey(k.id)}>
                Revoke
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
