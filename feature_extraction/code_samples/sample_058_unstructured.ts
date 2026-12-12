export interface UniversalRuleSpec {
  kind: string;
  required?: boolean;
  trim?: boolean;
  minLen?: number;
  maxLen?: number;
  regex?: RegExp;
  minNum?: number;
  maxNum?: number;
  isInt?: boolean;
  minItems?: number;
  maxItems?: number;
  itemSpec?: UniversalRuleSpec;
  fields?: Record<string, UniversalRuleSpec>;
  customChecks?: Array<{ code: string; msg: string; fn: (val: any) => boolean }>;
  allowCoerce?: boolean;
  defaultVal?: any;
}

export function runSchemaValidation(
  input: any,
  spec: UniversalRuleSpec,
  path: string,
  collectedErrors: any[],
  strictMode: boolean,
  depth: number,
): { ok: boolean; value: any; errors: any[] } {
  if (depth > 25) {
    collectedErrors.push({ path, code: 'DEPTH_LIMIT', message: 'Max nesting depth exceeded' });
    return { ok: false, value: input, errors: collectedErrors };
  }

  let current = input;
  if (current === undefined || current === null) {
    if (spec.defaultVal !== undefined) {
      current = spec.defaultVal;
    } else if (spec.required !== false) {
      collectedErrors.push({ path, code: 'REQUIRED', message: 'Field is required' });
      return { ok: false, value: current, errors: collectedErrors };
    } else {
      return { ok: true, value: current, errors: collectedErrors };
    }
  }

  if (spec.kind === 'string') {
    if (typeof current !== 'string') {
      if (spec.allowCoerce && (typeof current === 'number' || typeof current === 'boolean')) {
        current = String(current);
      } else {
        collectedErrors.push({ path, code: 'TYPE_STRING', message: 'Expected string' });
        return { ok: false, value: current, errors: collectedErrors };
      }
    }
    if (spec.trim) {
      current = current.trim();
    }
    if (spec.minLen !== undefined && current.length < spec.minLen) {
      collectedErrors.push({ path, code: 'MIN_LENGTH', message: `Min length ${spec.minLen}` });
    }
    if (spec.maxLen !== undefined && current.length > spec.maxLen) {
      collectedErrors.push({ path, code: 'MAX_LENGTH', message: `Max length ${spec.maxLen}` });
    }
    if (spec.regex && !spec.regex.test(current)) {
      collectedErrors.push({ path, code: 'PATTERN_MISMATCH', message: 'Regex check failed' });
    }
    if (spec.customChecks) {
      for (let i = 0; i < spec.customChecks.length; i++) {
        if (!spec.customChecks[i].fn(current)) {
          collectedErrors.push({
            path,
            code: spec.customChecks[i].code,
            message: spec.customChecks[i].msg,
          });
        }
      }
    }
  } else if (spec.kind === 'number') {
    if (typeof current !== 'number') {
      if (spec.allowCoerce && typeof current === 'string' && current.trim() !== '') {
        const converted = Number(current);
        if (!Number.isNaN(converted)) {
          current = converted;
        }
      }
    }
    if (typeof current !== 'number' || Number.isNaN(current)) {
      collectedErrors.push({ path, code: 'TYPE_NUMBER', message: 'Expected number' });
      return { ok: false, value: current, errors: collectedErrors };
    }
    if (spec.isInt && !Number.isInteger(current)) {
      collectedErrors.push({ path, code: 'INTEGER_REQUIRED', message: 'Expected integer' });
    }
    if (spec.minNum !== undefined && current < spec.minNum) {
      collectedErrors.push({ path, code: 'MIN_VALUE', message: `Min value ${spec.minNum}` });
    }
    if (spec.maxNum !== undefined && current > spec.maxNum) {
      collectedErrors.push({ path, code: 'MAX_VALUE', message: `Max value ${spec.maxNum}` });
    }
    if (spec.customChecks) {
      for (let i = 0; i < spec.customChecks.length; i++) {
        if (!spec.customChecks[i].fn(current)) {
          collectedErrors.push({
            path,
            code: spec.customChecks[i].code,
            message: spec.customChecks[i].msg,
          });
        }
      }
    }
  } else if (spec.kind === 'array') {
    if (!Array.isArray(current)) {
      collectedErrors.push({ path, code: 'TYPE_ARRAY', message: 'Expected array' });
      return { ok: false, value: current, errors: collectedErrors };
    }
    if (spec.minItems !== undefined && current.length < spec.minItems) {
      collectedErrors.push({ path, code: 'MIN_ITEMS', message: `Min items ${spec.minItems}` });
    }
    if (spec.maxItems !== undefined && current.length > spec.maxItems) {
      collectedErrors.push({ path, code: 'MAX_ITEMS', message: `Max items ${spec.maxItems}` });
    }
    const nextArr: any[] = [];
    for (let idx = 0; idx < current.length; idx++) {
      if (spec.itemSpec) {
        const res = runSchemaValidation(
          current[idx],
          spec.itemSpec,
          `${path}[${idx}]`,
          collectedErrors,
          strictMode,
          depth + 1,
        );
        nextArr.push(res.value);
      } else {
        nextArr.push(current[idx]);
      }
    }
    current = nextArr;
    if (spec.customChecks) {
      for (let i = 0; i < spec.customChecks.length; i++) {
        if (!spec.customChecks[i].fn(current)) {
          collectedErrors.push({
            path,
            code: spec.customChecks[i].code,
            message: spec.customChecks[i].msg,
          });
        }
      }
    }
  } else if (spec.kind === 'object') {
    if (typeof current !== 'object' || Array.isArray(current)) {
      collectedErrors.push({ path, code: 'TYPE_OBJECT', message: 'Expected object' });
      return { ok: false, value: current, errors: collectedErrors };
    }
    const nextObj: any = {};
    const keys = spec.fields ? Object.keys(spec.fields) : [];
    for (let k = 0; k < keys.length; k++) {
      const key = keys[k];
      const childRes = runSchemaValidation(
        current[key],
        spec.fields![key],
        `${path}.${key}`,
        collectedErrors,
        strictMode,
        depth + 1,
      );
      nextObj[key] = childRes.value;
    }
    if (strictMode && spec.fields) {
      const inputKeys = Object.keys(current);
      for (let m = 0; m < inputKeys.length; m++) {
        if (!spec.fields[inputKeys[m]]) {
          collectedErrors.push({
            path: `${path}.${inputKeys[m]}`,
            code: 'UNKNOWN_KEY',
            message: 'Unexpected property',
          });
        }
      }
    }
    current = nextObj;
  } else {
    collectedErrors.push({ path, code: 'UNKNOWN_KIND', message: `Unsupported kind ${spec.kind}` });
  }

  return { ok: collectedErrors.length === 0, value: current, errors: collectedErrors };
}
