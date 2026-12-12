const RANGE_OPERATORS = new Set(['gt', 'gte', 'lt', 'lte', 'eq', 'ne']);

function decodeSegment(raw) {
  return decodeURIComponent(raw.replace(/\+/g, ' '));
}

function coerceScalar(value) {
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value !== '' && !Number.isNaN(Number(value))) return Number(value);
  return value;
}

function parseFieldOperator(rawKey) {
  const bracketIdx = rawKey.indexOf('[');
  if (bracketIdx === -1 || !rawKey.endsWith(']')) return { field: rawKey, operator: null };
  const field = rawKey.slice(0, bracketIdx);
  const inner = rawKey.slice(bracketIdx + 1, -1);
  if (inner === '') return { field, operator: 'in' };
  return RANGE_OPERATORS.has(inner) ? { field, operator: inner } : { field: rawKey, operator: null };
}

function attachFilter(target, field, operator, rawValues) {
  const decoded = rawValues.map((v) => coerceScalar(decodeSegment(v)));
  if (operator === 'in') {
    target[field] = (Array.isArray(target[field]) ? target[field] : []).concat(decoded);
    return;
  }
  if (operator) {
    target[field] = { ...(target[field] || {}), [operator]: decoded[0] };
    return;
  }
  if (decoded.length > 1) {
    target[field] = decoded;
  } else if (field in target) {
    target[field] = (Array.isArray(target[field]) ? target[field] : [target[field]]).concat(decoded);
  } else {
    target[field] = decoded[0];
  }
}

export function parseQueryFilters(queryString) {
  const trimmed = (queryString || '').replace(/^\?/, '').trim();
  if (!trimmed) return {};
  const filters = {};
  for (const part of trimmed.split('&')) {
    if (!part) continue;
    const eqIdx = part.indexOf('=');
    const rawKey = eqIdx === -1 ? part : part.slice(0, eqIdx);
    const rawVal = eqIdx === -1 ? '' : part.slice(eqIdx + 1);
    const key = decodeSegment(rawKey);
    if (!key) continue;
    const { field, operator } = parseFieldOperator(key);
    const values = rawVal.includes(',') ? rawVal.split(',') : [rawVal];
    attachFilter(filters, field, operator, values);
  }
  return filters;
}

export function serializeQueryFilters(filters) {
  const pairs = [];
  for (const [field, val] of Object.entries(filters || {})) {
    if (val === undefined || val === null) continue;
    if (Array.isArray(val)) {
      for (const item of val) {
        pairs.push(`${encodeURIComponent(field + '[]')}=${encodeURIComponent(String(item))}`);
      }
    } else if (typeof val === 'object') {
      for (const [op, bound] of Object.entries(val)) {
        pairs.push(`${encodeURIComponent(`${field}[${op}]`)}=${encodeURIComponent(String(bound))}`);
      }
    } else {
      pairs.push(`${encodeURIComponent(field)}=${encodeURIComponent(String(val))}`);
    }
  }
  return pairs.join('&');
}
