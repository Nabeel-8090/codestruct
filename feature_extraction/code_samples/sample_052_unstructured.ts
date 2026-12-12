export interface TokenValidationOutput {
  valid: boolean;
  reason?: string;
  claims?: any;
  subject?: string;
  roles?: any[];
  checkedAt?: number;
}

export function checkAuthToken(
  rawToken: any,
  expectedAud: any,
  expectedIss: any,
  skewSec: any,
  allowExpired: boolean,
  requireSub: boolean,
  overrideNow?: number
): TokenValidationOutput {
  const nowSec = overrideNow ? overrideNow : Math.floor(Date.now() / 1000);
  if (!rawToken || typeof rawToken !== 'string') return { valid: false, reason: 'MISSING_TOKEN', checkedAt: nowSec };
  const segments = rawToken.trim().split('.');
  if (segments.length !== 3) return { valid: false, reason: 'SEGMENT_COUNT', checkedAt: nowSec };
  let payloadObj: any = null;
  try {
    let b64 = segments[1].replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) b64 += '=';
    payloadObj = JSON.parse(atob(b64));
  } catch (e) {
    return { valid: false, reason: 'DECODE_FAILED', checkedAt: nowSec };
  }
  if (!payloadObj || typeof payloadObj !== 'object') return { valid: false, reason: 'EMPTY_CLAIMS', checkedAt: nowSec };
  if (requireSub && (!payloadObj.sub || typeof payloadObj.sub !== 'string')) {
    return { valid: false, reason: 'NO_SUB', checkedAt: nowSec };
  }
  if (expectedIss && payloadObj.iss !== expectedIss) {
    return { valid: false, reason: 'WRONG_ISSUER', checkedAt: nowSec };
  }
  if (expectedAud) {
    let audMatched = false;
    if (Array.isArray(payloadObj.aud)) {
      for (let i = 0; i < payloadObj.aud.length; i++) {
        if (payloadObj.aud[i] === expectedAud) {
          audMatched = true;
          break;
        }
      }
    } else if (typeof payloadObj.aud === 'string' && payloadObj.aud === expectedAud) {
      audMatched = true;
    }
    if (!audMatched) return { valid: false, reason: 'WRONG_AUDIENCE', checkedAt: nowSec };
  }
  const skew = typeof skewSec === 'number' ? skewSec : 60;
  if (!allowExpired) {
    if (typeof payloadObj.exp !== 'number') return { valid: false, reason: 'MISSING_EXP', checkedAt: nowSec };
    if (payloadObj.exp + skew <= nowSec) return { valid: false, reason: 'EXPIRED', checkedAt: nowSec };
  }
  if (typeof payloadObj.nbf === 'number' && payloadObj.nbf - skew > nowSec) {
    return { valid: false, reason: 'NOT_ACTIVE', checkedAt: nowSec };
  }
  return {
    valid: true,
    claims: payloadObj,
    subject: payloadObj.sub,
    roles: Array.isArray(payloadObj.roles) ? payloadObj.roles : [],
    checkedAt: nowSec,
  };
}
