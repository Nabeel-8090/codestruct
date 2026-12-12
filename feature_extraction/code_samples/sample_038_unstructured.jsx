import React, { useState } from 'react';

export function NotificationPreferencesMatrix({ initialPrefs, onSave }) {
  const base = initialPrefs || {
    digest: 'daily',
    channels: {
      security: { email: true, sms: true, push: true },
      billing: { email: true, sms: false, push: false },
      mentions: { email: true, sms: false, push: true },
      reports: { email: true, sms: false, push: false },
      product: { email: false, sms: false, push: false },
    },
  };

  const [savedDigest, setSavedDigest] = useState(base.digest);
  const [digest, setDigest] = useState(base.digest);
  const [secEmail, setSecEmail] = useState(base.channels.security.email);
  const [secSms, setSecSms] = useState(base.channels.security.sms);
  const [secPush, setSecPush] = useState(base.channels.security.push);
  const [billEmail, setBillEmail] = useState(base.channels.billing.email);
  const [billSms, setBillSms] = useState(base.channels.billing.sms);
  const [billPush, setBillPush] = useState(base.channels.billing.push);
  const [menEmail, setMenEmail] = useState(base.channels.mentions.email);
  const [menSms, setMenSms] = useState(base.channels.mentions.sms);
  const [menPush, setMenPush] = useState(base.channels.mentions.push);
  const [repEmail, setRepEmail] = useState(base.channels.reports.email);
  const [repSms, setRepSms] = useState(base.channels.reports.sms);
  const [repPush, setRepPush] = useState(base.channels.reports.push);
  const [prodEmail, setProdEmail] = useState(base.channels.product.email);
  const [prodSms, setProdSms] = useState(base.channels.product.sms);
  const [prodPush, setProdPush] = useState(base.channels.product.push);
  const [savedSnap, setSavedSnap] = useState(JSON.stringify(base.channels));
  const [saving, setSaving] = useState(false);

  const currentObj = {
    security: { email: secEmail, sms: secSms, push: secPush },
    billing: { email: billEmail, sms: billSms, push: billPush },
    mentions: { email: menEmail, sms: menSms, push: menPush },
    reports: { email: repEmail, sms: repSms, push: repPush },
    product: { email: prodEmail, sms: prodSms, push: prodPush },
  };
  const dirty = digest !== savedDigest || JSON.stringify(currentObj) !== savedSnap;

  const toggleAllEmail = () => {
    const next = !(secEmail && billEmail && menEmail && repEmail && prodEmail);
    setSecEmail(next);
    setBillEmail(next);
    setMenEmail(next);
    setRepEmail(next);
    setProdEmail(next);
  };

  const toggleAllSms = () => {
    const next = !(secSms && billSms && menSms && repSms && prodSms);
    setSecSms(next);
    setBillSms(next);
    setMenSms(next);
    setRepSms(next);
    setProdSms(next);
  };

  const toggleAllPush = () => {
    const next = !(secPush && billPush && menPush && repPush && prodPush);
    setSecPush(next);
    setBillPush(next);
    setMenPush(next);
    setRepPush(next);
    setProdPush(next);
  };

  const handleReset = () => {
    const parsed = JSON.parse(savedSnap);
    setDigest(savedDigest);
    setSecEmail(parsed.security.email); setSecSms(parsed.security.sms); setSecPush(parsed.security.push);
    setBillEmail(parsed.billing.email); setBillSms(parsed.billing.sms); setBillPush(parsed.billing.push);
    setMenEmail(parsed.mentions.email); setMenSms(parsed.mentions.sms); setMenPush(parsed.mentions.push);
    setRepEmail(parsed.reports.email); setRepSms(parsed.reports.sms); setRepPush(parsed.reports.push);
    setProdEmail(parsed.product.email); setProdSms(parsed.product.sms); setProdPush(parsed.product.push);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (onSave) await onSave({ digest, channels: currentObj });
      setSavedDigest(digest);
      setSavedSnap(JSON.stringify(currentObj));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '680px', padding: '16px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
      <h2 style={{ margin: '0 0 4px 0', fontSize: '18px' }}>Notification Preferences</h2>
      <p style={{ margin: '0 0 16px 0', color: '#64748b', fontSize: '13px' }}>Choose how and when you receive alerts across channels.</p>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '8px 0' }}>Alert Category</th>
            <th><button type="button" onClick={toggleAllEmail}>Email</button></th>
            <th><button type="button" onClick={toggleAllSms}>SMS</button></th>
            <th><button type="button" onClick={toggleAllPush}>Push</button></th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderTop: '1px solid #f1f5f9' }}>
            <td style={{ padding: '10px 0' }}><div><strong>Security Alerts</strong></div><div style={{ fontSize: '12px', color: '#64748b' }}>Login attempts and password updates</div></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={secEmail} onChange={(e) => setSecEmail(e.target.checked)} /></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={secSms} onChange={(e) => setSecSms(e.target.checked)} /></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={secPush} onChange={(e) => setSecPush(e.target.checked)} /></td>
          </tr>
          <tr style={{ borderTop: '1px solid #f1f5f9' }}>
            <td style={{ padding: '10px 0' }}><div><strong>Billing &amp; Invoices</strong></div><div style={{ fontSize: '12px', color: '#64748b' }}>Payment receipts and plan renewals</div></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={billEmail} onChange={(e) => setBillEmail(e.target.checked)} /></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={billSms} onChange={(e) => setBillSms(e.target.checked)} /></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={billPush} onChange={(e) => setBillPush(e.target.checked)} /></td>
          </tr>
          <tr style={{ borderTop: '1px solid #f1f5f9' }}>
            <td style={{ padding: '10px 0' }}><div><strong>Mentions &amp; Replies</strong></div><div style={{ fontSize: '12px', color: '#64748b' }}>Direct comments and team tags</div></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={menEmail} onChange={(e) => setMenEmail(e.target.checked)} /></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={menSms} onChange={(e) => setMenSms(e.target.checked)} /></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={menPush} onChange={(e) => setMenPush(e.target.checked)} /></td>
          </tr>
          <tr style={{ borderTop: '1px solid #f1f5f9' }}>
            <td style={{ padding: '10px 0' }}><div><strong>Scheduled Reports</strong></div><div style={{ fontSize: '12px', color: '#64748b' }}>Automated analytics exports</div></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={repEmail} onChange={(e) => setRepEmail(e.target.checked)} /></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={repSms} onChange={(e) => setRepSms(e.target.checked)} /></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={repPush} onChange={(e) => setRepPush(e.target.checked)} /></td>
          </tr>
          <tr style={{ borderTop: '1px solid #f1f5f9' }}>
            <td style={{ padding: '10px 0' }}><div><strong>Product Updates</strong></div><div style={{ fontSize: '12px', color: '#64748b' }}>Release notes and feature announcements</div></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={prodEmail} onChange={(e) => setProdEmail(e.target.checked)} /></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={prodSms} onChange={(e) => setProdSms(e.target.checked)} /></td>
            <td style={{ textAlign: 'center' }}><input type="checkbox" checked={prodPush} onChange={(e) => setProdPush(e.target.checked)} /></td>
          </tr>
        </tbody>
      </table>
      <div style={{ marginTop: '16px', display: 'flex', gap: '16px', alignItems: 'center' }}>
        <span style={{ fontWeight: 600, fontSize: '13px' }}>Digest Frequency:</span>
        <label><input type="radio" checked={digest === 'realtime'} onChange={() => setDigest('realtime')} /> Real-time</label>
        <label><input type="radio" checked={digest === 'daily'} onChange={() => setDigest('daily')} /> Daily Digest</label>
        <label><input type="radio" checked={digest === 'weekly'} onChange={() => setDigest('weekly')} /> Weekly Summary</label>
      </div>
      {dirty && (
        <div style={{ marginTop: '16px', padding: '10px 14px', background: '#fef3c7', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: '#92400e' }}>You have unsaved notification changes</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={handleReset} disabled={saving}>Discard</button>
            <button type="button" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Preferences'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
