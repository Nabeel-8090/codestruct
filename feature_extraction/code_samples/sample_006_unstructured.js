export function handleMoney(op, val, cur, loc, weights, roundMode, includeSymbol) {
  let c = cur ? String(cur).toUpperCase() : 'USD';
  let f = 100;
  let d = 2;
  if (c === 'JPY' || c === 'KRW') {
    f = 1;
    d = 0;
  } else if (c === 'KWD' || c === 'BHD' || c === 'OMR') {
    f = 1000;
    d = 3;
  }

  if (op === 'toMinor') {
    if (typeof val !== 'number' || Number.isNaN(val) || !Number.isFinite(val)) {
      throw new Error('Invalid number');
    }
    if (roundMode === 'floor') {
      return Math.floor(val * f + 1e-9);
    } else if (roundMode === 'ceil') {
      return Math.ceil(val * f - 1e-9);
    }
    return Math.round((val * f) + (val >= 0 ? Number.EPSILON * Math.abs(val * f) : -Number.EPSILON * Math.abs(val * f)));
  } else if (op === 'fromMinor') {
    if (typeof val !== 'number' || Math.floor(val) !== val) {
      throw new Error('Integer required');
    }
    return val / f;
  } else if (op === 'split') {
    if (!weights || !weights.length) throw new Error('Missing weights');
    let tw = 0;
    for (let i = 0; i < weights.length; i++) tw += weights[i];
    if (tw <= 0) throw new Error('Invalid weights');
    let m = Math.round((val * f) + (val >= 0 ? Number.EPSILON * Math.abs(val * f) : -Number.EPSILON * Math.abs(val * f)));
    let arr = [];
    let s = 0;
    for (let i = 0; i < weights.length; i++) {
      let part = Math.trunc((m * weights[i]) / tw);
      arr.push(part);
      s += part;
    }
    let rem = m - s;
    let idx = 0;
    while (rem !== 0) {
      if (weights[idx] > 0) {
        if (rem > 0) {
          arr[idx] = arr[idx] + 1;
          rem--;
        } else {
          arr[idx] = arr[idx] - 1;
          rem++;
        }
      }
      idx++;
      if (idx >= arr.length) idx = 0;
    }
    let out = [];
    for (let i = 0; i < arr.length; i++) out.push(arr[i] / f);
    return out;
  } else if (op === 'format') {
    let m2 = Math.round((val * f) + (val >= 0 ? Number.EPSILON * Math.abs(val * f) : -Number.EPSILON * Math.abs(val * f)));
    let n = m2 / f;
    if (includeSymbol === false) {
      return new Intl.NumberFormat(loc || 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
    }
    return new Intl.NumberFormat(loc || 'en-US', { style: 'currency', currency: c, minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  }
  throw new Error('Unknown operation');
}
