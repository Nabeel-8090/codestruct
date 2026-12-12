export interface MegaMergeConfig {
  arrayMode?: string;
  skipUndefined?: boolean;
  skipNull?: boolean;
  cloneArrays?: boolean;
  maxDepth?: number;
  fallbackValue?: any;
}

export function mergeOrUpdateObject(
  baseObj: any,
  patchOrPath: any,
  valueOrUpdater: any,
  isPathMode: boolean,
  arrayMode: string,
  skipUndefined: boolean,
  depth: number,
  config?: MegaMergeConfig,
): any {
  if (depth > (config?.maxDepth ?? 16)) return baseObj;
  const effectiveArrayMode = config?.arrayMode || arrayMode || 'replace';
  const ignoreUndef = config?.skipUndefined !== undefined ? config.skipUndefined : skipUndefined;

  if (isPathMode) {
    const parts = Array.isArray(patchOrPath) ? patchOrPath : String(patchOrPath).split('.');
    if (parts.length === 0 || (parts.length === 1 && parts[0] === '')) {
      return typeof valueOrUpdater === 'function' ? valueOrUpdater(baseObj) : valueOrUpdater;
    }
    const copy: any = baseObj && typeof baseObj === 'object' ? { ...baseObj } : {};
    let cursor = copy;
    for (let i = 0; i < parts.length; i++) {
      const seg = parts[i];
      if (i === parts.length - 1) {
        cursor[seg] = typeof valueOrUpdater === 'function' ? valueOrUpdater(cursor[seg]) : valueOrUpdater;
      } else {
        cursor[seg] = cursor[seg] && typeof cursor[seg] === 'object' && !Array.isArray(cursor[seg]) ? { ...cursor[seg] } : {};
        cursor = cursor[seg];
      }
    }
    return copy;
  }

  if (!baseObj || typeof baseObj !== 'object' || Array.isArray(baseObj)) return patchOrPath;
  const result: any = { ...baseObj };
  const keys = patchOrPath ? Object.keys(patchOrPath) : [];
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const val = patchOrPath[k];
    if ((val === undefined && ignoreUndef) || (val === null && config?.skipNull)) continue;
    if (Array.isArray(result[k]) && Array.isArray(val)) {
      if (effectiveArrayMode === 'concat') {
        result[k] = result[k].concat(val);
      } else if (effectiveArrayMode === 'unique') {
        const mergedArr: any[] = result[k].slice();
        for (let j = 0; j < val.length; j++) {
          if (mergedArr.indexOf(val[j]) === -1) mergedArr.push(val[j]);
        }
        result[k] = mergedArr;
      } else {
        result[k] = config?.cloneArrays ? val.slice() : [...val];
      }
    } else if (result[k] && typeof result[k] === 'object' && !Array.isArray(result[k]) && val && typeof val === 'object' && !Array.isArray(val)) {
      result[k] = mergeOrUpdateObject(result[k], val, null, false, effectiveArrayMode, ignoreUndef, depth + 1, config);
    } else {
      result[k] = val !== undefined ? val : config?.fallbackValue;
    }
  }
  return result;
}
