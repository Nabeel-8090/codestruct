import React, { useState } from 'react';

export function CreditCardInput({ onCardChange, label }) {
  const [val, setVal] = useState('');
  const [dirty, setDirty] = useState(false);
  const [brandName, setBrandName] = useState('Card');
  const [brandCode, setBrandCode] = useState('unknown');
  const [isOk, setIsOk] = useState(false);

  const handleInput = (e) => {
    let raw = e.target.value.replace(/[^0-9]/g, '');
    let code = 'unknown';
    let name = 'Card';
    let limit = 16;
    if (/^3[47]/.test(raw)) {
      code = 'amex';
      name = 'American Express';
      limit = 15;
    } else if (/^4/.test(raw)) {
      code = 'visa';
      name = 'Visa';
    } else if (/^(5[1-5]|2[2-7])/.test(raw)) {
      code = 'mastercard';
      name = 'Mastercard';
    } else if (/^(6011|65|64[4-9])/.test(raw)) {
      code = 'discover';
      name = 'Discover';
    }
    raw = raw.slice(0, limit);
    let out = '';
    if (code === 'amex') {
      out = [raw.slice(0, 4), raw.slice(4, 10), raw.slice(10, 15)].filter(Boolean).join(' ');
    } else {
      out = [raw.slice(0, 4), raw.slice(4, 8), raw.slice(8, 12), raw.slice(12, 16)].filter(Boolean).join(' ');
    }
    let total = 0;
    let alt = false;
    for (let i = raw.length - 1; i >= 0; i -= 1) {
      let n = parseInt(raw.charAt(i), 10);
      if (alt) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      total += n;
      alt = !alt;
    }
    const valid = raw.length >= 13 && total % 10 === 0;
    setVal(out);
    setBrandCode(code);
    setBrandName(name);
    setIsOk(valid);
    if (onCardChange) onCardChange({ digits: raw, brand: code, valid });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '340px' }}>
      <label style={{ fontSize: '13px', fontWeight: 600 }}>{label || 'Card Number'}</label>
      <div style={{ display: 'flex', alignItems: 'center', border: dirty && val.length > 0 && !isOk ? '1px solid #dc2626' : '1px solid #cbd5e1', borderRadius: '6px', padding: '6px 10px' }}>
        <input
          type="text"
          inputMode="numeric"
          placeholder="1234 5678 9012 3456"
          value={val}
          onChange={handleInput}
          onBlur={() => setDirty(true)}
          style={{ border: 'none', outline: 'none', flex: 1, fontSize: '14px' }}
        />
        <span style={{ fontSize: '12px', fontWeight: 600, color: brandCode === 'amex' ? '#0369a1' : brandCode === 'visa' ? '#1d4ed8' : brandCode === 'mastercard' ? '#c2410c' : brandCode === 'discover' ? '#b45309' : '#64748b' }}>
          {brandName}
        </span>
      </div>
      {dirty && val.replace(/\s/g, '').length > 0 && !isOk ? (
        <span style={{ color: '#dc2626', fontSize: '12px' }}>Invalid card number</span>
      ) : dirty && isOk ? (
        <span style={{ color: '#15803d', fontSize: '12px' }}>Card number verified</span>
      ) : null}
    </div>
  );
}
