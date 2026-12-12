import React, { useState } from 'react';

export default function PricingComparisonBoard({
  starterPrice = 15,
  proPrice = 39,
  enterprisePrice = 99,
  defaultCycle = 'annual',
  defaultSeats = 5,
  currentTier = '',
  promoCode = '',
  onSelectTier,
}) {
  const [cycle, setCycle] = useState(defaultCycle);
  const [seats, setSeats] = useState(defaultSeats);
  const [chosen, setChosen] = useState(currentTier);
  const [code, setCode] = useState(promoCode);
  const [extraDiscount, setExtraDiscount] = useState(0);

  const applyPromo = () => {
    if (code.trim().toUpperCase() === 'TEAM10') {
      setExtraDiscount(0.1);
    } else if (code.trim().toUpperCase() === 'SAVE15') {
      setExtraDiscount(0.15);
    } else {
      setExtraDiscount(0);
    }
  };

  return (
    <div style={{ maxWidth: 980, margin: '0 auto', padding: 16, fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div style={{ display: 'flex', backgroundColor: '#e5e7eb', borderRadius: 8, padding: 3 }}>
          <button
            type="button"
            onClick={() => setCycle('monthly')}
            style={{
              padding: '6px 14px',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              backgroundColor: cycle === 'monthly' ? '#fff' : 'transparent',
              fontWeight: cycle === 'monthly' ? 700 : 400,
            }}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle('annual')}
            style={{
              padding: '6px 14px',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              backgroundColor: cycle === 'annual' ? '#fff' : 'transparent',
              fontWeight: cycle === 'annual' ? 700 : 400,
            }}
          >
            Annual (-20%)
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <label style={{ fontSize: 13 }}>
            Seats:{' '}
            <input
              type="number"
              min={1}
              value={seats}
              onChange={(e) => setSeats(Number(e.target.value) > 0 ? Number(e.target.value) : 1)}
              style={{ width: 65, padding: 4, border: '1px solid #cbd5e1', borderRadius: 5 }}
            />
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Promo code"
            style={{ width: 110, padding: '4px 8px', border: '1px solid #cbd5e1', borderRadius: 5, fontSize: 12 }}
          />
          <button type="button" onClick={applyPromo} style={{ padding: '5px 10px', fontSize: 12 }}>
            Apply
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        <div style={{ border: chosen === 'starter' ? '2px solid #2563eb' : '1px solid #d1d5db', borderRadius: 10, padding: 16 }}>
          <h3 style={{ margin: '0 0 6px' }}>Starter</h3>
          <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 10px' }}>Core tools for small teams</p>
          <div style={{ fontSize: 26, fontWeight: 700 }}>
            ${Math.round(starterPrice * (cycle === 'annual' ? 0.8 : 1) * (1 - extraDiscount))}
            <span style={{ fontSize: 12, fontWeight: 400, color: '#6b7280' }}>/seat/mo</span>
          </div>
          <div style={{ fontSize: 12, color: '#4b5563', marginBottom: 12 }}>
            Total: ${(Math.round(starterPrice * (cycle === 'annual' ? 0.8 : 1) * (1 - extraDiscount)) * seats * (cycle === 'annual' ? 12 : 1)).toLocaleString()} {cycle === 'annual' ? '/yr' : '/mo'}
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px', fontSize: 13, lineHeight: 1.7 }}>
            <li>✓ Up to 10 projects</li>
            <li>✓ Email support</li>
            <li>— SSO & audit logs</li>
          </ul>
          <button
            type="button"
            onClick={() => {
              setChosen('starter');
              if (onSelectTier) onSelectTier('starter', cycle, seats, Math.round(starterPrice * (cycle === 'annual' ? 0.8 : 1) * (1 - extraDiscount)) * seats * (cycle === 'annual' ? 12 : 1));
            }}
            style={{ width: '100%', padding: 9, borderRadius: 7, border: 'none', cursor: 'pointer', backgroundColor: chosen === 'starter' ? '#1e40af' : '#f3f4f6', color: chosen === 'starter' ? '#fff' : '#111827', fontWeight: 600 }}
          >
            {chosen === 'starter' ? 'Current Selection' : 'Select Starter'}
          </button>
        </div>

        <div style={{ border: chosen === 'pro' ? '2px solid #2563eb' : '2px solid #93c5fd', borderRadius: 10, padding: 16, backgroundColor: '#f8fafc' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: '0 0 6px' }}>Growth</h3>
            <span style={{ fontSize: 11, fontWeight: 700, backgroundColor: '#dbeafe', color: '#1d4ed8', padding: '2px 8px', borderRadius: 10 }}>Popular</span>
          </div>
          <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 10px' }}>Automation and priority SLAs</p>
          <div style={{ fontSize: 26, fontWeight: 700 }}>
            ${Math.round(proPrice * (cycle === 'annual' ? 0.8 : 1) * (1 - extraDiscount))}
            <span style={{ fontSize: 12, fontWeight: 400, color: '#6b7280' }}>/seat/mo</span>
          </div>
          <div style={{ fontSize: 12, color: '#4b5563', marginBottom: 12 }}>
            Total: ${(Math.round(proPrice * (cycle === 'annual' ? 0.8 : 1) * (1 - extraDiscount)) * seats * (cycle === 'annual' ? 12 : 1)).toLocaleString()} {cycle === 'annual' ? '/yr' : '/mo'}
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px', fontSize: 13, lineHeight: 1.7 }}>
            <li>✓ Unlimited projects</li>
            <li>✓ Priority chat & email</li>
            <li>✓ Role-based permissions</li>
          </ul>
          <button
            type="button"
            onClick={() => {
              setChosen('pro');
              if (onSelectTier) onSelectTier('pro', cycle, seats, Math.round(proPrice * (cycle === 'annual' ? 0.8 : 1) * (1 - extraDiscount)) * seats * (cycle === 'annual' ? 12 : 1));
            }}
            style={{ width: '100%', padding: 9, borderRadius: 7, border: 'none', cursor: 'pointer', backgroundColor: chosen === 'pro' ? '#1e40af' : '#2563eb', color: '#fff', fontWeight: 600 }}
          >
            {chosen === 'pro' ? 'Current Selection' : 'Select Growth'}
          </button>
        </div>

        <div style={{ border: chosen === 'enterprise' ? '2px solid #2563eb' : '1px solid #d1d5db', borderRadius: 10, padding: 16 }}>
          <h3 style={{ margin: '0 0 6px' }}>Enterprise</h3>
          <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 10px' }}>Dedicated compliance & support</p>
          <div style={{ fontSize: 26, fontWeight: 700 }}>
            ${Math.round(enterprisePrice * (cycle === 'annual' ? 0.8 : 1) * (1 - extraDiscount))}
            <span style={{ fontSize: 12, fontWeight: 400, color: '#6b7280' }}>/seat/mo</span>
          </div>
          <div style={{ fontSize: 12, color: '#4b5563', marginBottom: 12 }}>
            Total: ${(Math.round(enterprisePrice * (cycle === 'annual' ? 0.8 : 1) * (1 - extraDiscount)) * seats * (cycle === 'annual' ? 12 : 1)).toLocaleString()} {cycle === 'annual' ? '/yr' : '/mo'}
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px', fontSize: 13, lineHeight: 1.7 }}>
            <li>✓ Unlimited projects</li>
            <li>✓ 24/7 dedicated manager</li>
            <li>✓ SAML SSO & audit logs</li>
          </ul>
          <button
            type="button"
            onClick={() => {
              setChosen('enterprise');
              if (onSelectTier) onSelectTier('enterprise', cycle, seats, Math.round(enterprisePrice * (cycle === 'annual' ? 0.8 : 1) * (1 - extraDiscount)) * seats * (cycle === 'annual' ? 12 : 1));
            }}
            style={{ width: '100%', padding: 9, borderRadius: 7, border: 'none', cursor: 'pointer', backgroundColor: chosen === 'enterprise' ? '#1e40af' : '#f3f4f6', color: chosen === 'enterprise' ? '#fff' : '#111827', fontWeight: 600 }}
          >
            {chosen === 'enterprise' ? 'Current Selection' : 'Select Enterprise'}
          </button>
        </div>
      </div>
    </div>
  );
}
