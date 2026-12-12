import React, { useState, useMemo, useId } from 'react';

const CARD_BRANDS = [
  { id: 'amex', label: 'American Express', pattern: /^3[47]/, maxLength: 15, groups: [4, 6, 5] },
  { id: 'visa', label: 'Visa', pattern: /^4/, maxLength: 16, groups: [4, 4, 4, 4] },
  { id: 'mastercard', label: 'Mastercard', pattern: /^(5[1-5]|2[2-7])/, maxLength: 16, groups: [4, 4, 4, 4] },
  { id: 'discover', label: 'Discover', pattern: /^(6011|65|64[4-9])/, maxLength: 16, groups: [4, 4, 4, 4] },
];

const DEFAULT_BRAND = { id: 'unknown', label: 'Card', maxLength: 16, groups: [4, 4, 4, 4] };

function detectBrand(digits) {
  return CARD_BRANDS.find((brand) => brand.pattern.test(digits)) || DEFAULT_BRAND;
}

function formatCardDigits(digits, groups) {
  const parts = [];
  let offset = 0;
  for (const size of groups) {
    if (offset >= digits.length) break;
    parts.push(digits.slice(offset, offset + size));
    offset += size;
  }
  return parts.join(' ');
}

function passesLuhn(digits) {
  if (digits.length < 13) return false;
  let sum = 0;
  let doubleNext = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (doubleNext) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleNext = !doubleNext;
  }
  return sum % 10 === 0;
}

export function CreditCardInput({ onCardChange, label = 'Card Number' }) {
  const inputId = useId();
  const [digits, setDigits] = useState('');
  const [touched, setTouched] = useState(false);

  const brand = useMemo(() => detectBrand(digits), [digits]);
  const formatted = useMemo(() => formatCardDigits(digits, brand.groups), [digits, brand]);
  const isValid = useMemo(() => passesLuhn(digits), [digits]);
  const showError = touched && digits.length > 0 && !isValid;

  const handleChange = (event) => {
    const raw = event.target.value.replace(/\D/g, '').slice(0, brand.maxLength);
    const clipped = raw.slice(0, detectBrand(raw).maxLength);
    setDigits(clipped);
    onCardChange?.({ digits: clipped, brand: detectBrand(clipped).id, valid: passesLuhn(clipped) });
  };

  return (
    <div className="cc-field">
      <label htmlFor={inputId} className="cc-label">{label}</label>
      <div className="cc-input-row">
        <input id={inputId} type="text" inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" value={formatted} onChange={handleChange} onBlur={() => setTouched(true)} aria-invalid={showError} />
        <span className={`cc-brand cc-brand-${brand.id}`}>{brand.label}</span>
      </div>
      {showError && <p className="cc-error" role="alert">Invalid card number</p>}
    </div>
  );
}
