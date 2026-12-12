export function executeEtlJob(
  rawInput,
  inputFormat,
  csvDelimiter,
  aliasMap,
  fieldSchema,
  uniqueKeys,
  shouldTrim,
  strictJson,
  keepRawOnError,
  defaultLocale
) {
  const delim = csvDelimiter || ',';
  const trim = shouldTrim !== false;
  let records = [];

  if (Array.isArray(rawInput)) {
    for (let i = 0; i < rawInput.length; i++) {
      records.push(Object.assign({}, rawInput[i]));
    }
  } else {
    const text = String(rawInput || '').trim();
    if (text.length > 0) {
      let fmt = inputFormat || 'auto';
      if (fmt === 'auto') {
        if (text[0] === '[' || text[0] === '{') {
          fmt = 'json';
        } else {
          fmt = 'csv';
        }
      }
      if (fmt === 'json') {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          records = parsed;
        } else {
          records = [parsed];
        }
      } else if (fmt === 'ndjson') {
        const parts = text.split(/\r?\n/);
        for (let i = 0; i < parts.length; i++) {
          const ln = parts[i].trim();
          if (ln) {
            try {
              records.push(JSON.parse(ln));
            } catch (err) {
              if (strictJson) throw err;
            }
          }
        }
      } else {
        const lines = [];
        let buf = '';
        let quoted = false;
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          const nx = text[i + 1];
          if (ch === '"') {
            if (quoted && nx === '"') {
              buf += '""';
              i++;
            } else {
              quoted = !quoted;
              buf += ch;
            }
          } else if ((ch === '\n' || ch === '\r') && !quoted) {
            if (ch === '\r' && nx === '\n') i++;
            if (buf.trim().length > 0) lines.push(buf);
            buf = '';
          } else {
            buf += ch;
          }
        }
        if (buf.trim().length > 0) lines.push(buf);

        if (lines.length > 0) {
          const headers = [];
          let hVal = '';
          let hQ = false;
          for (let j = 0; j < lines[0].length; j++) {
            const c = lines[0][j];
            const n = lines[0][j + 1];
            if (c === '"') {
              if (hQ && n === '"') {
                hVal += '"';
                j++;
              } else {
                hQ = !hQ;
              }
            } else if (c === delim && !hQ) {
              headers.push(trim ? hVal.trim() : hVal);
              hVal = '';
            } else {
              hVal += c;
            }
          }
          headers.push(trim ? hVal.trim() : hVal);

          for (let r = 1; r < lines.length; r++) {
            const vals = [];
            let cVal = '';
            let cQ = false;
            for (let j = 0; j < lines[r].length; j++) {
              const c = lines[r][j];
              const n = lines[r][j + 1];
              if (c === '"') {
                if (cQ && n === '"') {
                  cVal += '"';
                  j++;
                } else {
                  cQ = !cQ;
                }
              } else if (c === delim && !cQ) {
                vals.push(cVal);
                cVal = '';
              } else {
                cVal += c;
              }
            }
            vals.push(cVal);
            const obj = {};
            for (let k = 0; k < headers.length; k++) {
              obj[headers[k]] = vals[k] !== undefined ? vals[k] : '';
            }
            records.push(obj);
          }
        }
      }
    }
  }

  const valid = [];
  const invalid = [];
  const seen = {};
  let dupCount = 0;
  const aliases = aliasMap || {};
  const rules = fieldSchema || {};
  const keys = uniqueKeys || [];

  for (let idx = 0; idx < records.length; idx++) {
    const src = records[idx];
    const mapped = {};
    const srcKeys = Object.keys(src);
    for (let k = 0; k < srcKeys.length; k++) {
      const rawKey = srcKeys[k];
      const trimmedKey = rawKey.trim();
      const target = aliases[trimmedKey] || aliases[trimmedKey.toLowerCase()] || trimmedKey;
      mapped[target] = src[rawKey];
    }

    const out = {};
    const rowErrs = [];
    const ruleFields = Object.keys(rules);
    for (let f = 0; f < ruleFields.length; f++) {
      const field = ruleFields[f];
      const spec = rules[field];
      const v = mapped[field];
      const empty = v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

      if (empty) {
        if (spec.defaultValue !== undefined) {
          out[field] = spec.defaultValue;
        } else if (spec.required) {
          rowErrs.push({ field: field, reason: 'Missing required field' });
        } else {
          out[field] = null;
        }
      } else {
        const t = spec.type || 'string';
        let converted = null;
        let failed = false;
        if (t === 'string') {
          converted = trim ? String(v).trim() : String(v);
        } else if (t === 'integer') {
          const num = Number(typeof v === 'string' ? v.trim() : v);
          if (!Number.isInteger(num)) {
            rowErrs.push({ field: field, reason: 'Expected integer' });
            failed = true;
          } else {
            converted = num;
          }
        } else if (t === 'number') {
          const num = Number(typeof v === 'string' ? v.trim() : v);
          if (!Number.isFinite(num)) {
            rowErrs.push({ field: field, reason: 'Expected number' });
            failed = true;
          } else {
            converted = num;
          }
        } else if (t === 'boolean') {
          if (typeof v === 'boolean') {
            converted = v;
          } else {
            const s = String(v).trim().toLowerCase();
            if (s === 'true' || s === '1' || s === 'yes') {
              converted = true;
            } else if (s === 'false' || s === '0' || s === 'no') {
              converted = false;
            } else {
              rowErrs.push({ field: field, reason: 'Expected boolean' });
              failed = true;
            }
          }
        } else if (t === 'date') {
          const d = v instanceof Date ? v : new Date(String(v).trim());
          if (Number.isNaN(d.getTime())) {
            rowErrs.push({ field: field, reason: 'Expected valid date' });
            failed = true;
          } else {
            converted = defaultLocale ? d.toLocaleString(defaultLocale) : d.toISOString();
          }
        } else {
          rowErrs.push({ field: field, reason: 'Unsupported type ' + t });
          failed = true;
        }

        if (!failed) {
          if (typeof spec.validate === 'function' && !spec.validate(converted)) {
            rowErrs.push({ field: field, reason: 'Custom validation failed' });
          } else {
            out[field] = converted;
          }
        }
      }
    }

    if (rowErrs.length > 0) {
      invalid.push({
        rowIndex: idx,
        rawRow: keepRawOnError === false ? undefined : src,
        errors: rowErrs,
      });
    } else {
      let isDup = false;
      if (keys.length > 0) {
        let sig = '';
        for (let d = 0; d < keys.length; d++) {
          sig += JSON.stringify(out[keys[d]] !== undefined ? out[keys[d]] : null) + '|';
        }
        if (seen[sig]) {
          isDup = true;
          dupCount++;
        } else {
          seen[sig] = true;
        }
      }
      if (!isDup) {
        valid.push(out);
      }
    }
  }

  return {
    validRows: valid,
    errorRows: invalid,
    stats: {
      totalInput: records.length,
      accepted: valid.length,
      rejected: invalid.length,
      duplicatesSkipped: dupCount,
    },
  };
}
