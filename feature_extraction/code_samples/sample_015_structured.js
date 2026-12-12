const TEXT_ENCODER = new TextEncoder();

function toBase64Url(bytes) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let output = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const triple = (b0 << 16) | (b1 << 8) | b2;
    output += alphabet[(triple >>> 18) & 0x3f];
    output += alphabet[(triple >>> 12) & 0x3f];
    if (i + 1 < bytes.length) output += alphabet[(triple >>> 6) & 0x3f];
    if (i + 2 < bytes.length) output += alphabet[triple & 0x3f];
  }
  return output;
}

function fromBase64Url(str) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const lookup = new Int16Array(128).fill(-1);
  for (let i = 0; i < alphabet.length; i += 1) {
    lookup[alphabet.charCodeAt(i)] = i;
  }
  const bytes = [];
  for (let i = 0; i < str.length; i += 4) {
    const c0 = lookup[str.charCodeAt(i)];
    const c1 = lookup[str.charCodeAt(i + 1)];
    const c2 = i + 2 < str.length ? lookup[str.charCodeAt(i + 2)] : -1;
    const c3 = i + 3 < str.length ? lookup[str.charCodeAt(i + 3)] : -1;
    if (c0 < 0 || c1 < 0) throw new Error('Malformed base64url segment.');
    bytes.push((c0 << 2) | (c1 >>> 4));
    if (c2 >= 0) bytes.push(((c1 & 0x0f) << 4) | (c2 >>> 2));
    if (c3 >= 0) bytes.push(((c2 & 0x03) << 6) | c3);
  }
  return new Uint8Array(bytes);
}

function digestBytesHex(input) {
  const bytes = typeof input === 'string' ? TEXT_ENCODER.encode(input) : input;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  let h3 = 0x85ebca6b;
  let h4 = 0xc2b2ae35;
  for (let i = 0; i < bytes.length; i += 1) {
    const b = bytes[i];
    h1 = Math.imul(h1 ^ b, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + b + (h1 & 0xff), 0x85ebca6b) >>> 0;
    h3 = (h3 ^ ((h2 << 7) | (h2 >>> 25)) ^ b) >>> 0;
    h4 = Math.imul(h4 ^ h3, 0x27d4eb2f) >>> 0;
  }
  return [h1, h2, h3, h4].map((v) => v.toString(16).padStart(8, '0')).join('');
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function generateId(prefix, entropySeed) {
  const randPart = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0');
  const hashPart = digestBytesHex(`${prefix}:${Date.now()}:${entropySeed}:${randPart}`).slice(0, 16);
  return `${prefix}_${hashPart}_${randPart}`;
}

export class TokenCodec {
  constructor(signingSecret) {
    if (!signingSecret || signingSecret.length < 16) {
      throw new Error('Signing secret must be at least 16 characters.');
    }
    this.signingSecret = signingSecret;
  }

  sign(claims, ttlMs, nowMs = Date.now()) {
    const header = { alg: 'HS256-SIM', typ: 'JWT' };
    const payload = {
      ...claims,
      iat: Math.floor(nowMs / 1000),
      exp: Math.floor((nowMs + ttlMs) / 1000),
    };
    const encodedHeader = toBase64Url(TEXT_ENCODER.encode(JSON.stringify(header)));
    const encodedPayload = toBase64Url(TEXT_ENCODER.encode(JSON.stringify(payload)));
    const body = `${encodedHeader}.${encodedPayload}`;
    const signature = digestBytesHex(`${this.signingSecret}:${body}`);
    return `${body}.${signature}`;
  }

  verify(token, nowMs = Date.now()) {
    if (typeof token !== 'string') {
      return { valid: false, reason: 'missing_token' };
    }
    const segments = token.split('.');
    if (segments.length !== 3) {
      return { valid: false, reason: 'malformed_token' };
    }
    const [encodedHeader, encodedPayload, providedSig] = segments;
    const expectedSig = digestBytesHex(`${this.signingSecret}:${encodedHeader}.${encodedPayload}`);
    if (!constantTimeEqual(providedSig, expectedSig)) {
      return { valid: false, reason: 'invalid_signature' };
    }
    try {
      const payloadJson = new TextDecoder().decode(fromBase64Url(encodedPayload));
      const claims = JSON.parse(payloadJson);
      if (typeof claims.exp !== 'number' || Math.floor(nowMs / 1000) >= claims.exp) {
        return { valid: false, reason: 'token_expired', claims };
      }
      return { valid: true, claims };
    } catch (_error) {
      return { valid: false, reason: 'corrupt_payload' };
    }
  }
}

export class LoginThrottleGuard {
  constructor({ maxAttempts = 5, windowMs = 300_000, baseLockoutMs = 60_000, maxLockoutMs = 900_000 } = {}) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
    this.baseLockoutMs = baseLockoutMs;
    this.maxLockoutMs = maxLockoutMs;
    this.buckets = new Map();
  }

  getKey(identifier, ipAddress) {
    return `${String(identifier).toLowerCase()}::${ipAddress || 'unknown'}`;
  }

  pruneBucket(bucket, nowMs) {
    const cutoff = nowMs - this.windowMs;
    bucket.failures = bucket.failures.filter((ts) => ts >= cutoff);
  }

  checkStatus(identifier, ipAddress, nowMs = Date.now()) {
    const key = this.getKey(identifier, ipAddress);
    const bucket = this.buckets.get(key);
    if (!bucket) return { allowed: true, retryAfterMs: 0 };

    this.pruneBucket(bucket, nowMs);
    if (bucket.lockedUntil > nowMs) {
      return { allowed: false, retryAfterMs: bucket.lockedUntil - nowMs };
    }
    return { allowed: true, retryAfterMs: 0 };
  }

  recordFailure(identifier, ipAddress, nowMs = Date.now()) {
    const key = this.getKey(identifier, ipAddress);
    const bucket = this.buckets.get(key) || { failures: [], lockoutStrikes: 0, lockedUntil: 0 };
    this.pruneBucket(bucket, nowMs);
    bucket.failures.push(nowMs);

    if (bucket.failures.length >= this.maxAttempts) {
      bucket.lockoutStrikes += 1;
      const duration = Math.min(this.maxLockoutMs, this.baseLockoutMs * (2 ** (bucket.lockoutStrikes - 1)));
      bucket.lockedUntil = nowMs + duration;
      bucket.failures = [];
    }

    this.buckets.set(key, bucket);
    return {
      locked: bucket.lockedUntil > nowMs,
      lockedUntil: bucket.lockedUntil,
      remainingAttempts: Math.max(0, this.maxAttempts - bucket.failures.length),
    };
  }

  recordSuccess(identifier, ipAddress) {
    this.buckets.delete(this.getKey(identifier, ipAddress));
  }
}

export class PermissionMatrix {
  constructor(roleDefinitions = {}) {
    this.roles = new Map();
    for (const [roleName, def] of Object.entries(roleDefinitions)) {
      this.roles.set(roleName, {
        inherits: def.inherits || [],
        permissions: new Set(def.permissions || []),
      });
    }
  }

  expandRolePermissions(roleName, visited = new Set()) {
    if (visited.has(roleName)) return new Set();
    visited.add(roleName);

    const role = this.roles.get(roleName);
    if (!role) return new Set();

    const collected = new Set(role.permissions);
    for (const parentRole of role.inherits) {
      for (const perm of this.expandRolePermissions(parentRole, visited)) {
        collected.add(perm);
      }
    }
    return collected;
  }

  matchesRule(rule, resource, action) {
    const [ruleRes, ruleAct] = rule.split(':');
    const resMatch = ruleRes === '*' || ruleRes === resource;
    const actMatch = ruleAct === '*' || ruleAct === action;
    return resMatch && actMatch;
  }

  evaluate(principal, resource, action, context = {}) {
    if (!principal || principal.disabled) {
      return { allowed: false, reason: 'principal_inactive' };
    }
    if (context.tenantId && principal.tenantId && context.tenantId !== principal.tenantId) {
      if (!principal.roles.includes('super_admin')) {
        return { allowed: false, reason: 'tenant_mismatch' };
      }
    }

    const denied = principal.deniedPermissions || [];
    if (denied.some((rule) => this.matchesRule(rule, resource, action))) {
      return { allowed: false, reason: 'explicit_deny' };
    }

    const granted = new Set(principal.directPermissions || []);
    for (const roleName of principal.roles || []) {
      for (const perm of this.expandRolePermissions(roleName)) {
        granted.add(perm);
      }
    }

    for (const rule of granted) {
      if (this.matchesRule(rule, resource, action)) {
        return { allowed: true, matchedRule: rule };
      }
    }
    return { allowed: false, reason: 'missing_permission' };
  }
}

export class MfaChallengeManager {
  constructor({ ttlMs = 180_000, maxAttempts = 4 } = {}) {
    this.ttlMs = ttlMs;
    this.maxAttempts = maxAttempts;
    this.challenges = new Map();
  }

  computeTotpCode(secret, stepIndex) {
    const digest = digestBytesHex(`${secret}:${stepIndex}`);
    const numeric = parseInt(digest.slice(0, 8), 16) % 1_000_000;
    return String(numeric).padStart(6, '0');
  }

  issue(user, method = 'totp', nowMs = Date.now()) {
    const challengeId = generateId('mfa', user.id);
    const record = {
      challengeId,
      userId: user.id,
      method,
      attempts: 0,
      expiresAt: nowMs + this.ttlMs,
      verified: false,
    };
    this.challenges.set(challengeId, record);
    return { challengeId, method, expiresAt: record.expiresAt };
  }

  verify(challengeId, user, code, nowMs = Date.now()) {
    const record = this.challenges.get(challengeId);
    if (!record || record.userId !== user.id) {
      return { verified: false, reason: 'challenge_not_found' };
    }
    if (record.verified) {
      return { verified: false, reason: 'challenge_already_used' };
    }
    if (nowMs > record.expiresAt) {
      this.challenges.delete(challengeId);
      return { verified: false, reason: 'challenge_expired' };
    }
    record.attempts += 1;
    if (record.attempts > this.maxAttempts) {
      this.challenges.delete(challengeId);
      return { verified: false, reason: 'max_mfa_attempts_exceeded' };
    }

    const submitted = String(code || '').trim();
    if (record.method === 'totp') {
      const currentStep = Math.floor(nowMs / 30_000);
      const validWindow = [-1, 0, 1].some((offset) => {
        const expected = this.computeTotpCode(user.mfaSecret, currentStep + offset);
        return constantTimeEqual(submitted, expected);
      });
      if (!validWindow) return { verified: false, reason: 'invalid_totp_code' };
    } else if (record.method === 'backup_code') {
      const codeHash = digestBytesHex(submitted);
      const idx = (user.backupCodeHashes || []).findIndex((h) => constantTimeEqual(h, codeHash));
      if (idx < 0) return { verified: false, reason: 'invalid_backup_code' };
      user.backupCodeHashes.splice(idx, 1);
    } else {
      return { verified: false, reason: 'unsupported_mfa_method' };
    }

    record.verified = true;
    this.challenges.delete(challengeId);
    return { verified: true };
  }
}

export class RefreshFamilyRegistry {
  constructor() {
    this.families = new Map();
    this.tokenHashToFamilyId = new Map();
  }

  createFamily(userId, sessionId, ttlMs, nowMs = Date.now()) {
    const familyId = generateId('fam', sessionId);
    const rawToken = generateId('rt', familyId);
    const tokenHash = digestBytesHex(rawToken);

    this.families.set(familyId, {
      familyId,
      userId,
      sessionId,
      generation: 1,
      activeTokenHash: tokenHash,
      priorTokenHashes: new Set(),
      revoked: false,
      revokeReason: null,
      expiresAt: nowMs + ttlMs,
    });
    this.tokenHashToFamilyId.set(tokenHash, familyId);

    return { familyId, refreshToken: rawToken };
  }

  rotate(rawToken, ttlMs, nowMs = Date.now()) {
    const tokenHash = digestBytesHex(String(rawToken || ''));
    const familyId = this.tokenHashToFamilyId.get(tokenHash);
    if (!familyId) {
      return { ok: false, reason: 'unknown_refresh_token', compromiseDetected: false };
    }

    const family = this.families.get(familyId);
    if (!family || family.revoked) {
      return { ok: false, reason: 'family_revoked', compromiseDetected: false, sessionId: family?.sessionId };
    }

    if (family.priorTokenHashes.has(tokenHash)) {
      family.revoked = true;
      family.revokeReason = 'refresh_token_reuse_detected';
      return {
        ok: false,
        reason: 'refresh_token_reuse_detected',
        compromiseDetected: true,
        familyId,
        sessionId: family.sessionId,
        userId: family.userId,
      };
    }

    if (nowMs >= family.expiresAt) {
      family.revoked = true;
      family.revokeReason = 'refresh_token_expired';
      return { ok: false, reason: 'refresh_token_expired', compromiseDetected: false, sessionId: family.sessionId };
    }

    if (!constantTimeEqual(family.activeTokenHash, tokenHash)) {
      return { ok: false, reason: 'token_mismatch', compromiseDetected: false };
    }

    family.priorTokenHashes.add(tokenHash);
    const nextToken = generateId('rt', `${familyId}:${family.generation + 1}`);
    const nextHash = digestBytesHex(nextToken);
    family.activeTokenHash = nextHash;
    family.generation += 1;
    family.expiresAt = nowMs + ttlMs;
    this.tokenHashToFamilyId.set(nextHash, familyId);

    return {
      ok: true,
      familyId,
      sessionId: family.sessionId,
      userId: family.userId,
      generation: family.generation,
      refreshToken: nextToken,
    };
  }

  revokeBySession(sessionId, reason = 'session_revoked') {
    for (const family of this.families.values()) {
      if (family.sessionId === sessionId && !family.revoked) {
        family.revoked = true;
        family.revokeReason = reason;
      }
    }
  }
}

export class AuditTrailLogger {
  constructor() {
    this.entries = [];
  }

  append({ eventType, actorId = null, ipAddress = null, outcome = 'success', metadata = {}, nowMs = Date.now() }) {
    const seq = this.entries.length + 1;
    const prevHash = this.entries.length > 0 ? this.entries[this.entries.length - 1].entryHash : '0'.repeat(32);
    const body = { seq, timestamp: nowMs, eventType, actorId, ipAddress, outcome, metadata, prevHash };
    const entryHash = digestBytesHex(JSON.stringify(body));
    const entry = { ...body, entryHash };
    this.entries.push(entry);
    return entry;
  }

  query({ actorId = null, eventType = null, sinceMs = 0, limit = 100 } = {}) {
    return this.entries
      .filter((entry) => {
        if (actorId && entry.actorId !== actorId) return false;
        if (eventType && entry.eventType !== eventType) return false;
        if (entry.timestamp < sinceMs) return false;
        return true;
      })
      .slice(-limit);
  }

  verifyIntegrity() {
    let expectedPrev = '0'.repeat(32);
    for (let i = 0; i < this.entries.length; i += 1) {
      const entry = this.entries[i];
      if (entry.seq !== i + 1 || !constantTimeEqual(entry.prevHash, expectedPrev)) {
        return { intact: false, brokenAtSeq: entry.seq };
      }
      const { entryHash, ...body } = entry;
      const recomputed = digestBytesHex(JSON.stringify(body));
      if (!constantTimeEqual(entryHash, recomputed)) {
        return { intact: false, brokenAtSeq: entry.seq };
      }
      expectedPrev = entryHash;
    }
    return { intact: true, totalEntries: this.entries.length };
  }
}

export class SessionAuthService {
  constructor({ users, roleDefinitions, signingSecret, accessTtlMs = 900_000, refreshTtlMs = 604_800_000 } = {}) {
    this.users = new Map((users || []).map((u) => [u.username.toLowerCase(), u]));
    this.usersById = new Map((users || []).map((u) => [u.id, u]));
    this.sessions = new Map();
    this.accessTtlMs = accessTtlMs;
    this.refreshTtlMs = refreshTtlMs;
    this.tokens = new TokenCodec(signingSecret);
    this.throttle = new LoginThrottleGuard();
    this.permissions = new PermissionMatrix(roleDefinitions);
    this.mfa = new MfaChallengeManager();
    this.refreshFamilies = new RefreshFamilyRegistry();
    this.audit = new AuditTrailLogger();
  }

  verifyPassword(user, plainPassword) {
    const candidateHash = digestBytesHex(`${user.passwordSalt}:${plainPassword}`);
    return constantTimeEqual(candidateHash, user.passwordHash);
  }

  issueSessionTokens(user, { ipAddress, userAgent, nowMs }) {
    const sessionId = generateId('sess', user.id);
    const session = {
      sessionId,
      userId: user.id,
      tenantId: user.tenantId || null,
      ipAddress,
      userAgent: userAgent || 'unknown',
      createdAt: nowMs,
      lastSeenAt: nowMs,
      revoked: false,
    };
    this.sessions.set(sessionId, session);

    const accessToken = this.tokens.sign(
      { sub: user.id, sid: sessionId, roles: user.roles, tenantId: user.tenantId || null },
      this.accessTtlMs,
      nowMs,
    );
    const { refreshToken, familyId } = this.refreshFamilies.createFamily(user.id, sessionId, this.refreshTtlMs, nowMs);

    return { sessionId, familyId, accessToken, refreshToken };
  }

  login({ username, password, ipAddress = '0.0.0.0', userAgent = 'unknown', nowMs = Date.now() }) {
    const throttleStatus = this.throttle.checkStatus(username, ipAddress, nowMs);
    if (!throttleStatus.allowed) {
      this.audit.append({ eventType: 'login_throttled', actorId: username, ipAddress, outcome: 'blocked', metadata: throttleStatus, nowMs });
      return { ok: false, error: 'too_many_attempts', retryAfterMs: throttleStatus.retryAfterMs };
    }

    const user = this.users.get(String(username || '').toLowerCase());
    if (!user || user.disabled || !this.verifyPassword(user, password)) {
      const failure = this.throttle.recordFailure(username, ipAddress, nowMs);
      this.audit.append({ eventType: 'login_failed', actorId: user?.id || username, ipAddress, outcome: 'denied', metadata: failure, nowMs });
      return { ok: false, error: 'invalid_credentials', ...failure };
    }

    this.throttle.recordSuccess(username, ipAddress);

    if (user.mfaEnabled) {
      const challenge = this.mfa.issue(user, user.preferredMfaMethod || 'totp', nowMs);
      this.audit.append({ eventType: 'mfa_challenge_issued', actorId: user.id, ipAddress, outcome: 'pending', metadata: { challengeId: challenge.challengeId }, nowMs });
      return { ok: true, status: 'mfa_required', challenge };
    }

    const issued = this.issueSessionTokens(user, { ipAddress, userAgent, nowMs });
    this.audit.append({ eventType: 'login_succeeded', actorId: user.id, ipAddress, outcome: 'success', metadata: { sessionId: issued.sessionId }, nowMs });
    return { ok: true, status: 'authenticated', ...issued };
  }

  completeMfa({ username, challengeId, code, ipAddress = '0.0.0.0', userAgent = 'unknown', nowMs = Date.now() }) {
    const user = this.users.get(String(username || '').toLowerCase());
    if (!user || user.disabled) {
      return { ok: false, error: 'invalid_user' };
    }
    const result = this.mfa.verify(challengeId, user, code, nowMs);
    if (!result.verified) {
      this.audit.append({ eventType: 'mfa_failed', actorId: user.id, ipAddress, outcome: 'denied', metadata: result, nowMs });
      return { ok: false, error: result.reason };
    }

    const issued = this.issueSessionTokens(user, { ipAddress, userAgent, nowMs });
    this.audit.append({ eventType: 'mfa_succeeded', actorId: user.id, ipAddress, outcome: 'success', metadata: { sessionId: issued.sessionId }, nowMs });
    return { ok: true, status: 'authenticated', ...issued };
  }

  refreshSession({ refreshToken, ipAddress = '0.0.0.0', nowMs = Date.now() }) {
    const rotated = this.refreshFamilies.rotate(refreshToken, this.refreshTtlMs, nowMs);
    if (!rotated.ok) {
      if (rotated.compromiseDetected && rotated.sessionId) {
        const session = this.sessions.get(rotated.sessionId);
        if (session) session.revoked = true;
      }
      this.audit.append({
        eventType: rotated.compromiseDetected ? 'token_reuse_compromise' : 'token_refresh_denied',
        actorId: rotated.userId || null,
        ipAddress,
        outcome: 'denied',
        metadata: rotated,
        nowMs,
      });
      return { ok: false, error: rotated.reason, compromiseDetected: rotated.compromiseDetected };
    }

    const session = this.sessions.get(rotated.sessionId);
    const user = this.usersById.get(rotated.userId);
    if (!session || session.revoked || !user || user.disabled) {
      return { ok: false, error: 'session_inactive' };
    }

    session.lastSeenAt = nowMs;
    const accessToken = this.tokens.sign(
      { sub: user.id, sid: session.sessionId, roles: user.roles, tenantId: user.tenantId || null },
      this.accessTtlMs,
      nowMs,
    );
    this.audit.append({ eventType: 'token_rotated', actorId: user.id, ipAddress, outcome: 'success', metadata: { generation: rotated.generation }, nowMs });
    return { ok: true, accessToken, refreshToken: rotated.refreshToken, sessionId: session.sessionId };
  }

  authorizeRequest({ accessToken, resource, action, context = {}, ipAddress = '0.0.0.0', nowMs = Date.now() }) {
    const verified = this.tokens.verify(accessToken, nowMs);
    if (!verified.valid) {
      this.audit.append({ eventType: 'authz_token_rejected', ipAddress, outcome: 'denied', metadata: { reason: verified.reason, resource, action }, nowMs });
      return { allowed: false, reason: verified.reason };
    }

    const session = this.sessions.get(verified.claims.sid);
    const user = this.usersById.get(verified.claims.sub);
    if (!session || session.revoked || !user) {
      return { allowed: false, reason: 'session_revoked' };
    }

    session.lastSeenAt = nowMs;
    const decision = this.permissions.evaluate(user, resource, action, context);
    this.audit.append({
      eventType: 'authz_evaluated',
      actorId: user.id,
      ipAddress,
      outcome: decision.allowed ? 'allowed' : 'denied',
      metadata: { resource, action, ...decision },
      nowMs,
    });
    return { ...decision, userId: user.id, sessionId: session.sessionId };
  }

  logout(sessionId, ipAddress = '0.0.0.0', nowMs = Date.now()) {
    const session = this.sessions.get(sessionId);
    if (!session) return false;
    session.revoked = true;
    this.refreshFamilies.revokeBySession(sessionId, 'user_logout');
    this.audit.append({ eventType: 'session_logout', actorId: session.userId, ipAddress, outcome: 'success', metadata: { sessionId }, nowMs });
    return true;
  }

  revokeUserSessions(userId, reason = 'administrative_revocation', nowMs = Date.now()) {
    let count = 0;
    for (const session of this.sessions.values()) {
      if (session.userId === userId && !session.revoked) {
        session.revoked = true;
        this.refreshFamilies.revokeBySession(session.sessionId, reason);
        count += 1;
      }
    }
    this.audit.append({ eventType: 'user_sessions_revoked', actorId: userId, outcome: 'success', metadata: { count, reason }, nowMs });
    return count;
  }
}
