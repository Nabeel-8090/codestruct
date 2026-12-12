export interface JwtClaims {
  readonly sub: string;
  readonly iss: string;
  readonly aud: string | readonly string[];
  readonly exp: number;
  readonly nbf?: number;
  readonly iat?: number;
  readonly roles?: readonly string[];
}

export interface GuardPolicy {
  readonly expectedIssuer: string;
  readonly requiredAudience: string;
  readonly clockSkewSeconds: number;
  readonly nowEpochSeconds?: number;
}

export type GuardReason =
  | 'MALFORMED_TOKEN'
  | 'INVALID_JSON'
  | 'ISSUER_MISMATCH'
  | 'AUDIENCE_MISMATCH'
  | 'TOKEN_EXPIRED'
  | 'TOKEN_NOT_YET_ACTIVE';

export type GuardVerdict =
  | { readonly allowed: true; readonly claims: JwtClaims }
  | { readonly allowed: false; readonly reason: GuardReason };

function decodeBase64UrlSegment(segment: string): string | null {
  if (!/^[A-Za-z0-9_-]+$/.test(segment)) return null;
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padding = (4 - (normalized.length % 4)) % 4;
  try {
    return atob(normalized + '='.repeat(padding));
  } catch {
    return null;
  }
}

export function parseJwtClaims(token: string): JwtClaims | null {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return null;
  const decoded = decodeBase64UrlSegment(parts[1]);
  if (decoded === null) return null;
  try {
    const parsed: unknown = JSON.parse(decoded);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const candidate = parsed as Partial<JwtClaims>;
    if (typeof candidate.sub !== 'string' || typeof candidate.iss !== 'string' || typeof candidate.exp !== 'number') {
      return null;
    }
    return candidate as JwtClaims;
  } catch {
    return null;
  }
}

function matchesAudience(aud: JwtClaims['aud'], required: string): boolean {
  return Array.isArray(aud) ? aud.includes(required) : aud === required;
}

export function evaluateTokenGuard(token: string, policy: GuardPolicy): GuardVerdict {
  const claims = parseJwtClaims(token);
  if (!claims) return { allowed: false, reason: 'MALFORMED_TOKEN' };
  if (claims.iss !== policy.expectedIssuer) return { allowed: false, reason: 'ISSUER_MISMATCH' };
  if (!matchesAudience(claims.aud, policy.requiredAudience)) return { allowed: false, reason: 'AUDIENCE_MISMATCH' };
  const now = policy.nowEpochSeconds ?? Math.floor(Date.now() / 1000);
  if (claims.exp + policy.clockSkewSeconds <= now) return { allowed: false, reason: 'TOKEN_EXPIRED' };
  if (claims.nbf !== undefined && claims.nbf - policy.clockSkewSeconds > now) {
    return { allowed: false, reason: 'TOKEN_NOT_YET_ACTIVE' };
  }
  return { allowed: true, claims };
}
