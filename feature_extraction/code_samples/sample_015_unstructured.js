export function createAuthMonolith(userList, roleMap, jwtSecret, accessMs, refreshMs, maxLoginTries, lockWindowMs, baseLockMs, maxLockMs) {
  const state = {
    users: {},
    usersById: {},
    sessions: {},
    families: {},
    tokenHashIndex: {},
    throttle: {},
    mfaChallenges: {},
    auditRows: [],
    roles: roleMap || {},
    secret: jwtSecret,
    accessTtl: accessMs || 900000,
    refreshTtl: refreshMs || 604800000,
    maxTries: maxLoginTries || 5,
    windowMs: lockWindowMs || 300000,
    baseLock: baseLockMs || 60000,
    maxLock: maxLockMs || 900000,
  };

  if (Array.isArray(userList)) {
    for (let i = 0; i < userList.length; i++) {
      const u = userList[i];
      state.users[u.username.toLowerCase()] = u;
      state.usersById[u.id] = u;
    }
  }

  function appendAuditInline(evt, actor, ip, outcome, metaObj, ts) {
    const prev = state.auditRows.length > 0 ? state.auditRows[state.auditRows.length - 1].entryHash : '00000000000000000000000000000000';
    const seqNum = state.auditRows.length + 1;
    const rawBody = JSON.stringify({ seq: seqNum, timestamp: ts, eventType: evt, actorId: actor, ipAddress: ip, outcome, metadata: metaObj, prevHash: prev });
    const bytes = new TextEncoder().encode(rawBody);
    let a = 0x811c9dc5, b = 0x9e3779b9, c = 0x85ebca6b, d = 0xc2b2ae35;
    for (let i = 0; i < bytes.length; i++) {
      const x = bytes[i];
      a = Math.imul(a ^ x, 0x01000193) >>> 0;
      b = Math.imul(b + x + (a & 0xff), 0x85ebca6b) >>> 0;
      c = (c ^ ((b << 7) | (b >>> 25)) ^ x) >>> 0;
      d = Math.imul(d ^ c, 0x27d4eb2f) >>> 0;
    }
    const eHash = a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0') + c.toString(16).padStart(8, '0') + d.toString(16).padStart(8, '0');
    const row = { seq: seqNum, timestamp: ts, eventType: evt, actorId: actor, ipAddress: ip, outcome, metadata: metaObj, prevHash: prev, entryHash: eHash };
    state.auditRows.push(row);
    return row;
  }

  function authenticateAndOpenSession(username, password, ipAddress, userAgent, tenantOverride, bypassThrottle, forcedMfaMethod, nowOverride) {
    const now = nowOverride || Date.now();
    const ip = ipAddress || '0.0.0.0';
    const ua = userAgent || 'unknown';
    const uname = String(username || '').toLowerCase();
    const tKey = uname + '::' + ip;

    if (!bypassThrottle) {
      const bucket = state.throttle[tKey];
      if (bucket) {
        const kept = [];
        for (let i = 0; i < bucket.failures.length; i++) {
          if (bucket.failures[i] >= now - state.windowMs) {
            kept.push(bucket.failures[i]);
          }
        }
        bucket.failures = kept;
        if (bucket.lockedUntil > now) {
          const wait = bucket.lockedUntil - now;
          appendAuditInline('login_throttled', uname, ip, 'blocked', { retryAfterMs: wait }, now);
          return { ok: false, error: 'too_many_attempts', retryAfterMs: wait };
        }
      }
    }

    const user = state.users[uname];
    let pwOk = false;
    if (user && !user.disabled) {
      const pwBytes = new TextEncoder().encode(user.passwordSalt + ':' + password);
      let h1 = 0x811c9dc5, h2 = 0x9e3779b9, h3 = 0x85ebca6b, h4 = 0xc2b2ae35;
      for (let i = 0; i < pwBytes.length; i++) {
        const x = pwBytes[i];
        h1 = Math.imul(h1 ^ x, 0x01000193) >>> 0;
        h2 = Math.imul(h2 + x + (h1 & 0xff), 0x85ebca6b) >>> 0;
        h3 = (h3 ^ ((h2 << 7) | (h2 >>> 25)) ^ x) >>> 0;
        h4 = Math.imul(h4 ^ h3, 0x27d4eb2f) >>> 0;
      }
      const pwHex = h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0') + h3.toString(16).padStart(8, '0') + h4.toString(16).padStart(8, '0');
      if (pwHex.length === user.passwordHash.length) {
        let diff = 0;
        for (let i = 0; i < pwHex.length; i++) diff |= pwHex.charCodeAt(i) ^ user.passwordHash.charCodeAt(i);
        if (diff === 0) pwOk = true;
      }
    }

    if (!pwOk) {
      let bkt = state.throttle[tKey];
      if (!bkt) {
        bkt = { failures: [], lockoutStrikes: 0, lockedUntil: 0 };
        state.throttle[tKey] = bkt;
      }
      const nextFails = [];
      for (let i = 0; i < bkt.failures.length; i++) {
        if (bkt.failures[i] >= now - state.windowMs) nextFails.push(bkt.failures[i]);
      }
      nextFails.push(now);
      bkt.failures = nextFails;
      if (bkt.failures.length >= state.maxTries) {
        bkt.lockoutStrikes += 1;
        const lockLen = Math.min(state.maxLock, state.baseLock * Math.pow(2, bkt.lockoutStrikes - 1));
        bkt.lockedUntil = now + lockLen;
        bkt.failures = [];
      }
      const failMeta = {
        locked: bkt.lockedUntil > now,
        lockedUntil: bkt.lockedUntil,
        remainingAttempts: Math.max(0, state.maxTries - bkt.failures.length),
      };
      appendAuditInline('login_failed', user ? user.id : uname, ip, 'denied', failMeta, now);
      return { ok: false, error: 'invalid_credentials', ...failMeta };
    }

    delete state.throttle[tKey];

    if (user.mfaEnabled) {
      const rnd = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0');
      const cid = 'mfa_' + rnd + '_' + now.toString(16);
      const method = forcedMfaMethod || user.preferredMfaMethod || 'totp';
      state.mfaChallenges[cid] = {
        challengeId: cid,
        userId: user.id,
        method: method,
        attempts: 0,
        expiresAt: now + 180000,
        verified: false,
      };
      appendAuditInline('mfa_challenge_issued', user.id, ip, 'pending', { challengeId: cid }, now);
      return {
        ok: true,
        status: 'mfa_required',
        challenge: { challengeId: cid, method: method, expiresAt: now + 180000 },
      };
    }

    const sRnd = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0');
    const sessId = 'sess_' + user.id + '_' + sRnd;
    state.sessions[sessId] = {
      sessionId: sessId,
      userId: user.id,
      tenantId: tenantOverride || user.tenantId || null,
      ipAddress: ip,
      userAgent: ua,
      createdAt: now,
      lastSeenAt: now,
      revoked: false,
    };

    const hdrBytes = new TextEncoder().encode(JSON.stringify({ alg: 'HS256-SIM', typ: 'JWT' }));
    const payBytes = new TextEncoder().encode(
      JSON.stringify({
        sub: user.id,
        sid: sessId,
        roles: user.roles,
        tenantId: tenantOverride || user.tenantId || null,
        iat: Math.floor(now / 1000),
        exp: Math.floor((now + state.accessTtl) / 1000),
      }),
    );
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    let b64h = '';
    for (let i = 0; i < hdrBytes.length; i += 3) {
      const t = (hdrBytes[i] << 16) | ((i + 1 < hdrBytes.length ? hdrBytes[i + 1] : 0) << 8) | (i + 2 < hdrBytes.length ? hdrBytes[i + 2] : 0);
      b64h += alpha[(t >>> 18) & 0x3f] + alpha[(t >>> 12) & 0x3f];
      if (i + 1 < hdrBytes.length) b64h += alpha[(t >>> 6) & 0x3f];
      if (i + 2 < hdrBytes.length) b64h += alpha[t & 0x3f];
    }
    let b64p = '';
    for (let i = 0; i < payBytes.length; i += 3) {
      const t = (payBytes[i] << 16) | ((i + 1 < payBytes.length ? payBytes[i + 1] : 0) << 8) | (i + 2 < payBytes.length ? payBytes[i + 2] : 0);
      b64p += alpha[(t >>> 18) & 0x3f] + alpha[(t >>> 12) & 0x3f];
      if (i + 1 < payBytes.length) b64p += alpha[(t >>> 6) & 0x3f];
      if (i + 2 < payBytes.length) b64p += alpha[t & 0x3f];
    }
    const sigSrc = new TextEncoder().encode(state.secret + ':' + b64h + '.' + b64p);
    let s1 = 0x811c9dc5, s2 = 0x9e3779b9, s3 = 0x85ebca6b, s4 = 0xc2b2ae35;
    for (let i = 0; i < sigSrc.length; i++) {
      const x = sigSrc[i];
      s1 = Math.imul(s1 ^ x, 0x01000193) >>> 0;
      s2 = Math.imul(s2 + x + (s1 & 0xff), 0x85ebca6b) >>> 0;
      s3 = (s3 ^ ((s2 << 7) | (s2 >>> 25)) ^ x) >>> 0;
      s4 = Math.imul(s4 ^ s3, 0x27d4eb2f) >>> 0;
    }
    const sigHex = s1.toString(16).padStart(8, '0') + s2.toString(16).padStart(8, '0') + s3.toString(16).padStart(8, '0') + s4.toString(16).padStart(8, '0');
    const accessToken = b64h + '.' + b64p + '.' + sigHex;

    const famId = 'fam_' + sessId + '_' + Math.floor(Math.random() * 99999);
    const rtRaw = 'rt_' + famId + '_' + Math.floor(Math.random() * 0xffffffff).toString(16);
    const rtBytes = new TextEncoder().encode(rtRaw);
    let r1 = 0x811c9dc5, r2 = 0x9e3779b9, r3 = 0x85ebca6b, r4 = 0xc2b2ae35;
    for (let i = 0; i < rtBytes.length; i++) {
      const x = rtBytes[i];
      r1 = Math.imul(r1 ^ x, 0x01000193) >>> 0;
      r2 = Math.imul(r2 + x + (r1 & 0xff), 0x85ebca6b) >>> 0;
      r3 = (r3 ^ ((r2 << 7) | (r2 >>> 25)) ^ x) >>> 0;
      r4 = Math.imul(r4 ^ r3, 0x27d4eb2f) >>> 0;
    }
    const rtHash = r1.toString(16).padStart(8, '0') + r2.toString(16).padStart(8, '0') + r3.toString(16).padStart(8, '0') + r4.toString(16).padStart(8, '0');
    state.families[famId] = { familyId: famId, userId: user.id, sessionId: sessId, generation: 1, activeTokenHash: rtHash, priorHashes: [], revoked: false, revokeReason: null, expiresAt: now + state.refreshTtl };
    state.tokenHashIndex[rtHash] = famId;

    appendAuditInline('login_succeeded', user.id, ip, 'success', { sessionId: sessId }, now);
    return { ok: true, status: 'authenticated', sessionId: sessId, familyId: famId, accessToken: accessToken, refreshToken: rtRaw };
  }

  function submitMfaAndOpenSession(username, challengeId, code, ipAddress, userAgent, nowOverride) {
    const now = nowOverride || Date.now();
    const ip = ipAddress || '0.0.0.0';
    const user = state.users[String(username || '').toLowerCase()];
    if (!user || user.disabled) return { ok: false, error: 'invalid_user' };

    const ch = state.mfaChallenges[challengeId];
    if (!ch || ch.userId !== user.id) {
      appendAuditInline('mfa_failed', user.id, ip, 'denied', { reason: 'challenge_not_found' }, now);
      return { ok: false, error: 'challenge_not_found' };
    }
    if (ch.verified) return { ok: false, error: 'challenge_already_used' };
    if (now > ch.expiresAt) {
      delete state.mfaChallenges[challengeId];
      appendAuditInline('mfa_failed', user.id, ip, 'denied', { reason: 'challenge_expired' }, now);
      return { ok: false, error: 'challenge_expired' };
    }
    ch.attempts += 1;
    if (ch.attempts > 4) {
      delete state.mfaChallenges[challengeId];
      appendAuditInline('mfa_failed', user.id, ip, 'denied', { reason: 'max_mfa_attempts_exceeded' }, now);
      return { ok: false, error: 'max_mfa_attempts_exceeded' };
    }

    const subCode = String(code || '').trim();
    let passed = false;
    if (ch.method === 'totp') {
      const step = Math.floor(now / 30000);
      for (let off = -1; off <= 1; off++) {
        const tb = new TextEncoder().encode(user.mfaSecret + ':' + (step + off));
        let t1 = 0x811c9dc5;
        let t2 = 0x9e3779b9;
        let t3 = 0x85ebca6b;
        let t4 = 0xc2b2ae35;
        for (let i = 0; i < tb.length; i++) {
          const x = tb[i];
          t1 = Math.imul(t1 ^ x, 0x01000193) >>> 0;
          t2 = Math.imul(t2 + x + (t1 & 0xff), 0x85ebca6b) >>> 0;
          t3 = (t3 ^ ((t2 << 7) | (t2 >>> 25)) ^ x) >>> 0;
          t4 = Math.imul(t4 ^ t3, 0x27d4eb2f) >>> 0;
        }
        const expected = String(parseInt(t1.toString(16).padStart(8, '0'), 16) % 1000000).padStart(6, '0');
        if (expected === subCode) {
          passed = true;
          break;
        }
      }
    } else if (ch.method === 'backup_code') {
      const bb = new TextEncoder().encode(subCode);
      let b1 = 0x811c9dc5;
      let b2 = 0x9e3779b9;
      let b3 = 0x85ebca6b;
      let b4 = 0xc2b2ae35;
      for (let i = 0; i < bb.length; i++) {
        const x = bb[i];
        b1 = Math.imul(b1 ^ x, 0x01000193) >>> 0;
        b2 = Math.imul(b2 + x + (b1 & 0xff), 0x85ebca6b) >>> 0;
        b3 = (b3 ^ ((b2 << 7) | (b2 >>> 25)) ^ x) >>> 0;
        b4 = Math.imul(b4 ^ b3, 0x27d4eb2f) >>> 0;
      }
      const bHash = b1.toString(16).padStart(8, '0') + b2.toString(16).padStart(8, '0') + b3.toString(16).padStart(8, '0') + b4.toString(16).padStart(8, '0');
      const list = user.backupCodeHashes || [];
      for (let j = 0; j < list.length; j++) {
        if (list[j] === bHash) {
          list.splice(j, 1);
          passed = true;
          break;
        }
      }
    }

    if (!passed) {
      appendAuditInline('mfa_failed', user.id, ip, 'denied', { reason: 'invalid_mfa_code' }, now);
      return { ok: false, error: 'invalid_mfa_code' };
    }

    ch.verified = true;
    delete state.mfaChallenges[challengeId];

    const sessId = 'sess_' + user.id + '_' + Math.floor(Math.random() * 0xffffffff).toString(16);
    state.sessions[sessId] = {
      sessionId: sessId,
      userId: user.id,
      tenantId: user.tenantId || null,
      ipAddress: ip,
      userAgent: userAgent || 'unknown',
      createdAt: now,
      lastSeenAt: now,
      revoked: false,
    };

    const fakeMfaFlag = user.mfaEnabled;
    user.mfaEnabled = false;
    const authRes = authenticateAndOpenSession(user.username, '', ip, userAgent, null, true, null, now);
    user.mfaEnabled = fakeMfaFlag;
    if (authRes && authRes.sessionId) {
      delete state.sessions[sessId];
      appendAuditInline('mfa_succeeded', user.id, ip, 'success', { sessionId: authRes.sessionId }, now);
      return authRes;
    }
    return { ok: false, error: 'mfa_session_issue_failed' };
  }

  function rotateAndValidateRefreshToken(rawToken, ipAddress, nowOverride) {
    const now = nowOverride || Date.now();
    const ip = ipAddress || '0.0.0.0';
    const bytes = new TextEncoder().encode(String(rawToken || ''));
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    let h3 = 0x85ebca6b;
    let h4 = 0xc2b2ae35;
    for (let i = 0; i < bytes.length; i++) {
      const x = bytes[i];
      h1 = Math.imul(h1 ^ x, 0x01000193) >>> 0;
      h2 = Math.imul(h2 + x + (h1 & 0xff), 0x85ebca6b) >>> 0;
      h3 = (h3 ^ ((h2 << 7) | (h2 >>> 25)) ^ x) >>> 0;
      h4 = Math.imul(h4 ^ h3, 0x27d4eb2f) >>> 0;
    }
    const tokenHash = h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0') + h3.toString(16).padStart(8, '0') + h4.toString(16).padStart(8, '0');
    const famId = state.tokenHashIndex[tokenHash];
    if (!famId) {
      appendAuditInline('token_refresh_denied', null, ip, 'denied', { reason: 'unknown_refresh_token' }, now);
      return { ok: false, error: 'unknown_refresh_token', compromiseDetected: false };
    }
    const fam = state.families[famId];
    if (!fam || fam.revoked) {
      appendAuditInline('token_refresh_denied', fam ? fam.userId : null, ip, 'denied', { reason: 'family_revoked' }, now);
      return { ok: false, error: 'family_revoked', compromiseDetected: false };
    }
    if (fam.priorHashes.indexOf(tokenHash) >= 0) {
      fam.revoked = true;
      fam.revokeReason = 'refresh_token_reuse_detected';
      if (state.sessions[fam.sessionId]) state.sessions[fam.sessionId].revoked = true;
      appendAuditInline('token_reuse_compromise', fam.userId, ip, 'denied', { familyId: famId, sessionId: fam.sessionId }, now);
      return { ok: false, error: 'refresh_token_reuse_detected', compromiseDetected: true };
    }
    if (now >= fam.expiresAt) {
      fam.revoked = true;
      fam.revokeReason = 'refresh_token_expired';
      appendAuditInline('token_refresh_denied', fam.userId, ip, 'denied', { reason: 'refresh_token_expired' }, now);
      return { ok: false, error: 'refresh_token_expired', compromiseDetected: false };
    }
    if (fam.activeTokenHash !== tokenHash) {
      return { ok: false, error: 'token_mismatch', compromiseDetected: false };
    }

    const sess = state.sessions[fam.sessionId];
    const user = state.usersById[fam.userId];
    if (!sess || sess.revoked || !user || user.disabled) {
      return { ok: false, error: 'session_inactive', compromiseDetected: false };
    }

    fam.priorHashes.push(tokenHash);
    fam.generation += 1;
    fam.expiresAt = now + state.refreshTtl;
    const nextToken = 'rt_' + famId + '_' + fam.generation + '_' + Math.floor(Math.random() * 0xffffffff).toString(16);
    const nb = new TextEncoder().encode(nextToken);
    let n1 = 0x811c9dc5;
    let n2 = 0x9e3779b9;
    let n3 = 0x85ebca6b;
    let n4 = 0xc2b2ae35;
    for (let i = 0; i < nb.length; i++) {
      const x = nb[i];
      n1 = Math.imul(n1 ^ x, 0x01000193) >>> 0;
      n2 = Math.imul(n2 + x + (n1 & 0xff), 0x85ebca6b) >>> 0;
      n3 = (n3 ^ ((n2 << 7) | (n2 >>> 25)) ^ x) >>> 0;
      n4 = Math.imul(n4 ^ n3, 0x27d4eb2f) >>> 0;
    }
    const nextHash = n1.toString(16).padStart(8, '0') + n2.toString(16).padStart(8, '0') + n3.toString(16).padStart(8, '0') + n4.toString(16).padStart(8, '0');
    fam.activeTokenHash = nextHash;
    state.tokenHashIndex[nextHash] = famId;
    sess.lastSeenAt = now;

    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    const hb = new TextEncoder().encode(JSON.stringify({ alg: 'HS256-SIM', typ: 'JWT' }));
    const pb = new TextEncoder().encode(
      JSON.stringify({
        sub: user.id,
        sid: sess.sessionId,
        roles: user.roles,
        tenantId: user.tenantId || null,
        iat: Math.floor(now / 1000),
        exp: Math.floor((now + state.accessTtl) / 1000),
      }),
    );
    let eh = '';
    for (let i = 0; i < hb.length; i += 3) {
      const t = (hb[i] << 16) | ((i + 1 < hb.length ? hb[i + 1] : 0) << 8) | (i + 2 < hb.length ? hb[i + 2] : 0);
      eh += alpha[(t >>> 18) & 0x3f] + alpha[(t >>> 12) & 0x3f];
      if (i + 1 < hb.length) eh += alpha[(t >>> 6) & 0x3f];
      if (i + 2 < hb.length) eh += alpha[t & 0x3f];
    }
    let ep = '';
    for (let i = 0; i < pb.length; i += 3) {
      const t = (pb[i] << 16) | ((i + 1 < pb.length ? pb[i + 1] : 0) << 8) | (i + 2 < pb.length ? pb[i + 2] : 0);
      ep += alpha[(t >>> 18) & 0x3f] + alpha[(t >>> 12) & 0x3f];
      if (i + 1 < pb.length) ep += alpha[(t >>> 6) & 0x3f];
      if (i + 2 < pb.length) ep += alpha[t & 0x3f];
    }
    const sb = new TextEncoder().encode(state.secret + ':' + eh + '.' + ep);
    let s1 = 0x811c9dc5;
    let s2 = 0x9e3779b9;
    let s3 = 0x85ebca6b;
    let s4 = 0xc2b2ae35;
    for (let i = 0; i < sb.length; i++) {
      const x = sb[i];
      s1 = Math.imul(s1 ^ x, 0x01000193) >>> 0;
      s2 = Math.imul(s2 + x + (s1 & 0xff), 0x85ebca6b) >>> 0;
      s3 = (s3 ^ ((s2 << 7) | (s2 >>> 25)) ^ x) >>> 0;
      s4 = Math.imul(s4 ^ s3, 0x27d4eb2f) >>> 0;
    }
    const sig = s1.toString(16).padStart(8, '0') + s2.toString(16).padStart(8, '0') + s3.toString(16).padStart(8, '0') + s4.toString(16).padStart(8, '0');
    appendAuditInline('token_rotated', user.id, ip, 'success', { generation: fam.generation }, now);
    return { ok: true, accessToken: eh + '.' + ep + '.' + sig, refreshToken: nextToken, sessionId: sess.sessionId };
  }

  function authorizeActionAndRecordAudit(accessToken, resource, action, tenantCtx, ipAddress, nowOverride) {
    const now = nowOverride || Date.now();
    const ip = ipAddress || '0.0.0.0';
    if (typeof accessToken !== 'string') {
      appendAuditInline('authz_token_rejected', null, ip, 'denied', { reason: 'missing_token', resource, action }, now);
      return { allowed: false, reason: 'missing_token' };
    }
    const parts = accessToken.split('.');
    if (parts.length !== 3) {
      appendAuditInline('authz_token_rejected', null, ip, 'denied', { reason: 'malformed_token', resource, action }, now);
      return { allowed: false, reason: 'malformed_token' };
    }
    const sb = new TextEncoder().encode(state.secret + ':' + parts[0] + '.' + parts[1]);
    let s1 = 0x811c9dc5;
    let s2 = 0x9e3779b9;
    let s3 = 0x85ebca6b;
    let s4 = 0xc2b2ae35;
    for (let i = 0; i < sb.length; i++) {
      const x = sb[i];
      s1 = Math.imul(s1 ^ x, 0x01000193) >>> 0;
      s2 = Math.imul(s2 + x + (s1 & 0xff), 0x85ebca6b) >>> 0;
      s3 = (s3 ^ ((s2 << 7) | (s2 >>> 25)) ^ x) >>> 0;
      s4 = Math.imul(s4 ^ s3, 0x27d4eb2f) >>> 0;
    }
    const expectedSig = s1.toString(16).padStart(8, '0') + s2.toString(16).padStart(8, '0') + s3.toString(16).padStart(8, '0') + s4.toString(16).padStart(8, '0');
    if (expectedSig !== parts[2]) {
      appendAuditInline('authz_token_rejected', null, ip, 'denied', { reason: 'invalid_signature', resource, action }, now);
      return { allowed: false, reason: 'invalid_signature' };
    }

    let claims;
    try {
      const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
      const rev = {};
      for (let i = 0; i < alpha.length; i++) rev[alpha[i]] = i;
      const out = [];
      for (let i = 0; i < parts[1].length; i += 4) {
        const c0 = rev[parts[1][i]];
        const c1 = rev[parts[1][i + 1]];
        const c2 = i + 2 < parts[1].length ? rev[parts[1][i + 2]] : -1;
        const c3 = i + 3 < parts[1].length ? rev[parts[1][i + 3]] : -1;
        out.push((c0 << 2) | (c1 >>> 4));
        if (c2 >= 0) out.push(((c1 & 0x0f) << 4) | (c2 >>> 2));
        if (c3 >= 0) out.push(((c2 & 0x03) << 6) | c3);
      }
      claims = JSON.parse(new TextDecoder().decode(new Uint8Array(out)));
    } catch (_e) {
      return { allowed: false, reason: 'corrupt_payload' };
    }
    if (!claims || typeof claims.exp !== 'number' || Math.floor(now / 1000) >= claims.exp) {
      appendAuditInline('authz_token_rejected', claims ? claims.sub : null, ip, 'denied', { reason: 'token_expired', resource, action }, now);
      return { allowed: false, reason: 'token_expired' };
    }

    const sess = state.sessions[claims.sid];
    const user = state.usersById[claims.sub];
    if (!sess || sess.revoked || !user || user.disabled) {
      return { allowed: false, reason: 'session_revoked' };
    }
    sess.lastSeenAt = now;

    if (tenantCtx && user.tenantId && tenantCtx !== user.tenantId && user.roles.indexOf('super_admin') < 0) {
      appendAuditInline('authz_evaluated', user.id, ip, 'denied', { resource, action, reason: 'tenant_mismatch' }, now);
      return { allowed: false, reason: 'tenant_mismatch', userId: user.id, sessionId: sess.sessionId };
    }

    const denied = user.deniedPermissions || [];
    for (let i = 0; i < denied.length; i++) {
      const seg = denied[i].split(':');
      if ((seg[0] === '*' || seg[0] === resource) && (seg[1] === '*' || seg[1] === action)) {
        appendAuditInline('authz_evaluated', user.id, ip, 'denied', { resource, action, reason: 'explicit_deny' }, now);
        return { allowed: false, reason: 'explicit_deny', userId: user.id, sessionId: sess.sessionId };
      }
    }

    const collected = [];
    const direct = user.directPermissions || [];
    for (let i = 0; i < direct.length; i++) collected.push(direct[i]);
    const queue = (user.roles || []).slice();
    const seenRoles = {};
    while (queue.length > 0) {
      const rName = queue.shift();
      if (seenRoles[rName]) continue;
      seenRoles[rName] = true;
      const rDef = state.roles[rName];
      if (rDef) {
        if (Array.isArray(rDef.permissions)) {
          for (let i = 0; i < rDef.permissions.length; i++) collected.push(rDef.permissions[i]);
        }
        if (Array.isArray(rDef.inherits)) {
          for (let i = 0; i < rDef.inherits.length; i++) queue.push(rDef.inherits[i]);
        }
      }
    }

    for (let i = 0; i < collected.length; i++) {
      const seg = collected[i].split(':');
      if ((seg[0] === '*' || seg[0] === resource) && (seg[1] === '*' || seg[1] === action)) {
        appendAuditInline('authz_evaluated', user.id, ip, 'allowed', { resource, action, matchedRule: collected[i] }, now);
        return { allowed: true, matchedRule: collected[i], userId: user.id, sessionId: sess.sessionId };
      }
    }

    appendAuditInline('authz_evaluated', user.id, ip, 'denied', { resource, action, reason: 'missing_permission' }, now);
    return { allowed: false, reason: 'missing_permission', userId: user.id, sessionId: sess.sessionId };
  }

  return {
    login: (u, p, ip, ua, tenant, bypass, mfaMethod, now) => authenticateAndOpenSession(u, p, ip, ua, tenant, bypass, mfaMethod, now),
    completeMfa: (u, cid, code, ip, ua, now) => submitMfaAndOpenSession(u, cid, code, ip, ua, now),
    refresh: (rt, ip, now) => rotateAndValidateRefreshToken(rt, ip, now),
    authorize: (tok, res, act, tenant, ip, now) => authorizeActionAndRecordAudit(tok, res, act, tenant, ip, now),
    logout: (sessId, ip, now) => {
      const ts = now || Date.now();
      const sess = state.sessions[sessId];
      if (!sess) return false;
      sess.revoked = true;
      const famKeys = Object.keys(state.families);
      for (let i = 0; i < famKeys.length; i++) {
        const fam = state.families[famKeys[i]];
        if (fam.sessionId === sessId) {
          fam.revoked = true;
          fam.revokeReason = 'user_logout';
        }
      }
      appendAuditInline('session_logout', sess.userId, ip || '0.0.0.0', 'success', { sessionId: sessId }, ts);
      return true;
    },
    verifyAuditChain: () => {
      let prev = '00000000000000000000000000000000';
      for (let i = 0; i < state.auditRows.length; i++) {
        const row = state.auditRows[i];
        if (row.seq !== i + 1 || row.prevHash !== prev) return { intact: false, brokenAtSeq: row.seq };
        prev = row.entryHash;
      }
      return { intact: true, totalEntries: state.auditRows.length };
    },
  };
}
