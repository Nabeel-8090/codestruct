const CURRENCY_EXPONENTS = new Map([
  ['JPY', 0],
  ['KRW', 0],
  ['BHD', 3],
  ['KWD', 3],
  ['OMR', 3],
]);

function getExponent(currency) {
  const code = String(currency || 'USD').toUpperCase();
  return CURRENCY_EXPONENTS.has(code) ? CURRENCY_EXPONENTS.get(code) : 2;
}

function getScaleFactor(currency) {
  return 10 ** getExponent(currency);
}

export function toMinorUnits(amount, currency = 'USD') {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new TypeError('Amount must be a finite number');
  }
  const scale = getScaleFactor(currency);
  const shifted = amount * scale;
  const adjustment = shifted >= 0 ? Number.EPSILON : -Number.EPSILON;
  return Math.round(shifted + adjustment * Math.abs(shifted));
}

export function fromMinorUnits(minorUnits, currency = 'USD') {
  if (!Number.isInteger(minorUnits)) {
    throw new TypeError('Minor units must be an integer');
  }
  const scale = getScaleFactor(currency);
  return minorUnits / scale;
}

export function allocateAmount(totalAmount, weights, currency = 'USD') {
  if (!Array.isArray(weights) || weights.length === 0) {
    throw new TypeError('Weights must be a non-empty array');
  }
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  if (totalWeight <= 0) {
    throw new RangeError('Total weight must be positive');
  }

  const totalMinor = toMinorUnits(totalAmount, currency);
  const shares = weights.map((weight) => Math.trunc((totalMinor * weight) / totalWeight));
  let remainder = totalMinor - shares.reduce((sum, part) => sum + part, 0);
  const step = remainder >= 0 ? 1 : -1;

  for (let i = 0; remainder !== 0; i = (i + 1) % shares.length) {
    if (weights[i] > 0) {
      shares[i] += step;
      remainder -= step;
    }
  }

  return shares.map((minor) => fromMinorUnits(minor, currency));
}

export function formatMoney(amount, locale = 'en-US', currency = 'USD') {
  const code = String(currency || 'USD').toUpperCase();
  const digits = getExponent(code);
  const normalized = fromMinorUnits(toMinorUnits(amount, code), code);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(normalized);
}
