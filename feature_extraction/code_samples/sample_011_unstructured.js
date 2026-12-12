export function checkAddressInput(addr, allowPoBox, needRegion, strictCase, maxStreetLen) {
  const errs = {};
  const out = {};
  if (!addr || typeof addr !== 'object') {
    return { valid: false, normalized: {}, errors: { form: 'Missing address payload.' } };
  }
  const s = typeof addr.street === 'string' ? addr.street.trim().replace(/\s+/g, ' ') : '';
  if (!s) {
    errs.street = 'Street is required.';
  } else {
    const limit = maxStreetLen || 120;
    if (s.length < 4 || s.length > limit) {
      errs.street = 'Street must be between 4 and ' + limit + ' characters.';
    } else if (!allowPoBox && /\bP\.?\s*O\.?\s*Box\b/i.test(s)) {
      errs.street = 'PO Box addresses are not permitted for this delivery method.';
    }
  }
  out.street = s;
  const c = typeof addr.city === 'string' ? addr.city.trim().replace(/\s+/g, ' ') : '';
  if (!c) {
    errs.city = 'City is required.';
  } else if (c.length < 2 || c.length > 80) {
    errs.city = 'City must be between 2 and 80 characters.';
  }
  out.city = c;
  const r = typeof addr.region === 'string' ? addr.region.trim().replace(/\s+/g, ' ') : '';
  if (needRegion || r.length > 0) {
    if (!r) {
      errs.region = 'State/Province is required.';
    } else if (r.length < 2 || r.length > 60) {
      errs.region = 'State/Province must be between 2 and 60 characters.';
    }
  }
  out.region = r;
  const cc = typeof addr.country === 'string' ? addr.country.trim().toUpperCase() : '';
  const zp = typeof addr.postalCode === 'string' ? addr.postalCode.trim().toUpperCase() : '';
  out.country = cc;
  out.postalCode = strictCase ? zp : zp;
  if (cc === 'US') {
    if (!zp) errs.postalCode = 'Postal code is required.';
    else if (!/^\d{5}(?:-\d{4})?$/.test(zp)) errs.postalCode = 'Invalid US ZIP code.';
  } else if (cc === 'CA') {
    if (!zp) errs.postalCode = 'Postal code is required.';
    else if (!/^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/.test(zp)) errs.postalCode = 'Invalid CA postal code.';
  } else if (cc === 'GB') {
    if (!zp) errs.postalCode = 'Postal code is required.';
    else if (!/^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/.test(zp)) errs.postalCode = 'Invalid UK postcode.';
  } else if (cc === 'DE') {
    if (!zp) errs.postalCode = 'Postal code is required.';
    else if (!/^\d{5}$/.test(zp)) errs.postalCode = 'Invalid DE postal code.';
  } else if (cc === 'AU') {
    if (!zp) errs.postalCode = 'Postal code is required.';
    else if (!/^\d{4}$/.test(zp)) errs.postalCode = 'Invalid AU postcode.';
  } else if (cc === 'JP') {
    if (!zp) errs.postalCode = 'Postal code is required.';
    else if (!/^\d{3}-\d{4}$/.test(zp)) errs.postalCode = 'Invalid JP postal code.';
  } else {
    errs.country = 'Unsupported country code.';
  }
  return { valid: Object.keys(errs).length === 0, normalized: out, errors: errs };
}
