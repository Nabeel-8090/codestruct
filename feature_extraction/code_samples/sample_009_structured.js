function splitCsvRecords(text) {
  const records = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (ch === '"') {
      if (inQuotes && next === '"') {
        current += '""';
        i += 1;
      } else {
        inQuotes = !inQuotes;
        current += ch;
      }
      continue;
    }

    if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') {
        i += 1;
      }
      if (current.trim().length > 0) {
        records.push(current);
      }
      current = '';
      continue;
    }

    current += ch;
  }

  if (current.trim().length > 0) {
    records.push(current);
  }
  return records;
}

export function parseCsvLine(line, delimiter = ',') {
  const fields = [];
  let value = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    const next = line[i + 1];

    if (ch === '"') {
      if (inQuotes && next === '"') {
        value += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (ch === delimiter && !inQuotes) {
      fields.push(value);
      value = '';
      continue;
    }

    value += ch;
  }

  fields.push(value);
  return fields;
}

export function parseCsv(text, { delimiter = ',', trimHeaders = true } = {}) {
  const lines = splitCsvRecords(String(text || ''));
  if (lines.length === 0) {
    return [];
  }

  const rawHeaders = parseCsvLine(lines[0], delimiter);
  const headers = rawHeaders.map((h) => (trimHeaders ? h.trim() : h));
  const rows = [];

  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCsvLine(lines[i], delimiter);
    const row = {};
    for (let col = 0; col < headers.length; col += 1) {
      row[headers[col]] = values[col] ?? '';
    }
    rows.push(row);
  }
  return rows;
}

function normalizeSourceRows(input, format = 'auto', delimiter = ',') {
  if (Array.isArray(input)) {
    return input.map((item) => ({ ...item }));
  }
  const raw = String(input || '').trim();
  if (!raw) {
    return [];
  }
  const detected = format === 'auto'
    ? (raw.startsWith('[') || raw.startsWith('{') ? 'json' : 'csv')
    : format;

  if (detected === 'json') {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [parsed];
  }
  if (detected === 'ndjson') {
    return raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  }
  return parseCsv(raw, { delimiter });
}

function mapHeaders(rawRow, headerMap = {}) {
  const mapped = {};
  for (const [key, value] of Object.entries(rawRow)) {
    const normalizedKey = key.trim();
    const targetKey = headerMap[normalizedKey] || headerMap[normalizedKey.toLowerCase()] || normalizedKey;
    mapped[targetKey] = value;
  }
  return mapped;
}

function isEmptyValue(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

const COERCERS = {
  string(value, trimStrings) {
    const str = String(value);
    return trimStrings ? str.trim() : str;
  },
  integer(value) {
    const num = Number(typeof value === 'string' ? value.trim() : value);
    if (!Number.isInteger(num)) {
      throw new Error(`Expected integer, got "${value}"`);
    }
    return num;
  },
  number(value) {
    const num = Number(typeof value === 'string' ? value.trim() : value);
    if (!Number.isFinite(num)) {
      throw new Error(`Expected finite number, got "${value}"`);
    }
    return num;
  },
  boolean(value) {
    if (typeof value === 'boolean') {
      return value;
    }
    const text = String(value).trim().toLowerCase();
    if (text === 'true' || text === '1' || text === 'yes') {
      return true;
    }
    if (text === 'false' || text === '0' || text === 'no') {
      return false;
    }
    throw new Error(`Expected boolean, got "${value}"`);
  },
  date(value) {
    const date = value instanceof Date ? value : new Date(String(value).trim());
    if (Number.isNaN(date.getTime())) {
      throw new Error(`Expected valid date, got "${value}"`);
    }
    return date.toISOString();
  },
};

function transformAndValidateRow(mappedRow, schema, trimStrings) {
  const normalized = {};
  const errors = [];

  for (const [field, rule] of Object.entries(schema)) {
    const rawValue = mappedRow[field];
    if (isEmptyValue(rawValue)) {
      if (rule.defaultValue !== undefined) {
        normalized[field] = rule.defaultValue;
        continue;
      }
      if (rule.required) {
        errors.push({ field, reason: 'Missing required field' });
        continue;
      }
      normalized[field] = null;
      continue;
    }

    const coercer = COERCERS[rule.type || 'string'];
    if (!coercer) {
      errors.push({ field, reason: `Unsupported type "${rule.type}"` });
      continue;
    }

    try {
      const typed = coercer(rawValue, trimStrings);
      if (typeof rule.validate === 'function' && !rule.validate(typed)) {
        errors.push({ field, reason: 'Failed custom validation' });
        continue;
      }
      normalized[field] = typed;
    } catch (err) {
      errors.push({ field, reason: err.message });
    }
  }

  return { normalized, errors };
}

function createDedupKey(row, dedupFields) {
  return dedupFields.map((field) => JSON.stringify(row[field] ?? null)).join('|');
}

export class EtlNormalizerPipeline {
  constructor({
    headerMap = {},
    schema = {},
    dedupFields = [],
    delimiter = ',',
    trimStrings = true,
  } = {}) {
    this.headerMap = headerMap;
    this.schema = schema;
    this.dedupFields = dedupFields;
    this.delimiter = delimiter;
    this.trimStrings = trimStrings;
  }

  run(input, { format = 'auto' } = {}) {
    const rawRows = normalizeSourceRows(input, format, this.delimiter);
    const validRows = [];
    const errorRows = [];
    const seenKeys = new Set();
    let duplicatesSkipped = 0;

    rawRows.forEach((rawRow, index) => {
      const mapped = mapHeaders(rawRow, this.headerMap);
      const { normalized, errors } = transformAndValidateRow(mapped, this.schema, this.trimStrings);

      if (errors.length > 0) {
        errorRows.push({ rowIndex: index, rawRow, errors });
        return;
      }

      if (this.dedupFields.length > 0) {
        const key = createDedupKey(normalized, this.dedupFields);
        if (seenKeys.has(key)) {
          duplicatesSkipped += 1;
          return;
        }
        seenKeys.add(key);
      }

      validRows.push(normalized);
    });

    return {
      validRows,
      errorRows,
      stats: {
        totalInput: rawRows.length,
        accepted: validRows.length,
        rejected: errorRows.length,
        duplicatesSkipped,
      },
    };
  }
}
