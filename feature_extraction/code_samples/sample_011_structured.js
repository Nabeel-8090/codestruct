const POSTAL_RULES = {
  US: { pattern: /^\d{5}(?:-\d{4})?$/, hint: '12345 or 12345-6789' },
  CA: { pattern: /^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i, hint: 'A1A 1A1' },
  GB: { pattern: /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i, hint: 'SW1A 1AA' },
  DE: { pattern: /^\d{5}$/, hint: '10115' },
  AU: { pattern: /^\d{4}$/, hint: '2000' },
  JP: { pattern: /^\d{3}-\d{4}$/, hint: '100-0001' },
};

const PO_BOX_PATTERN = /\bP\.?\s*O\.?\s*Box\b/i;

function normalizeField(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

function validateTextLength(value, label, minLen, maxLen) {
  if (!value) {
    return `${label} is required.`;
  }
  if (value.length < minLen || value.length > maxLen) {
    return `${label} must be between ${minLen} and ${maxLen} characters.`;
  }
  return null;
}

function validatePostalCode(countryCode, postalCode) {
  const rule = POSTAL_RULES[countryCode];
  if (!rule) {
    return `Postal validation is unavailable for country "${countryCode}".`;
  }
  if (!postalCode) {
    return 'Postal code is required.';
  }
  if (!rule.pattern.test(postalCode)) {
    return `Invalid postal code for ${countryCode}. Expected format: ${rule.hint}.`;
  }
  return null;
}

export function validateAddress(input, options = {}) {
  const { allowPoBox = true, requireRegion = false } = options;
  const normalized = {
    street: normalizeField(input?.street),
    city: normalizeField(input?.city),
    region: normalizeField(input?.region),
    country: normalizeField(input?.country).toUpperCase(),
    postalCode: normalizeField(input?.postalCode).toUpperCase(),
  };

  const errors = {};
  const streetError = validateTextLength(normalized.street, 'Street', 4, 120);
  if (streetError) {
    errors.street = streetError;
  } else if (!allowPoBox && PO_BOX_PATTERN.test(normalized.street)) {
    errors.street = 'PO Box addresses are not permitted for this delivery method.';
  }

  const cityError = validateTextLength(normalized.city, 'City', 2, 80);
  if (cityError) errors.city = cityError;

  if (requireRegion || normalized.region) {
    const regionError = validateTextLength(normalized.region, 'State/Province', 2, 60);
    if (regionError) errors.region = regionError;
  }

  if (!POSTAL_RULES[normalized.country]) {
    errors.country = 'Supported country code is required (US, CA, GB, DE, AU, JP).';
  } else {
    const postalError = validatePostalCode(normalized.country, normalized.postalCode);
    if (postalError) errors.postalCode = postalError;
  }

  return { valid: Object.keys(errors).length === 0, normalized, errors };
}
