import { createHmac, timingSafeEqual } from 'node:crypto';

export function createRateLimitedWebhookService(transportFn, clockFn, defaultWinMs, defaultMaxReq, defaultBurst, maxRetries, baseBackoff, maxBackoff) {
  const winMs = defaultWinMs || 60000;
  const maxReq = defaultMaxReq || 100;
  const burstCap = defaultBurst !== undefined ? defaultBurst : 20;
  const retryLimit = maxRetries || 4;
  const initDelay = baseBackoff || 500;
  const capDelay = maxBackoff || 30000;
  const nowFn = clockFn || (() => Date.now());

  const quotas = {};
  const buckets = {};
  const endpoints = {};
  let pendingQueue = [];
  let dlq = [];
  let totalDelivered = 0;

  return {
    setTenantQuota(tenantId, wMs, mReq, bAllow) {
      quotas[tenantId] = {
        windowMs: wMs || winMs,
        maxRequests: mReq || maxReq,
        burstAllowance: bAllow !== undefined ? bAllow : burstCap
      };
    },

    addEndpoint(ep) {
      endpoints[ep.id] = {
        id: ep.id,
        tenantId: ep.tenantId,
        url: ep.url,
        secret: ep.secret,
        enabled: ep.enabled !== false,
        events: Array.isArray(ep.events) ? ep.events.slice() : ['*']
      };
    },

    checkRateLimit(tenantId, cost) {
      const c = cost || 1;
      const now = nowFn();
      const q = quotas[tenantId] || { windowMs: winMs, maxRequests: maxReq, burstAllowance: burstCap };
      if (!buckets[tenantId]) {
        buckets[tenantId] = { stamps: [], burst: q.burstAllowance };
      }
      const b = buckets[tenantId];
      const cutoff = now - q.windowMs;
      while (b.stamps.length > 0 && b.stamps[0] <= cutoff) {
        b.stamps.shift();
      }
      if (b.stamps.length === 0) {
        b.burst = q.burstAllowance;
      }
      const room = Math.max(0, q.maxRequests - b.stamps.length);
      if (c <= room) {
        for (let i = 0; i < c; i++) b.stamps.push(now);
        return {
          allowed: true,
          remaining: Math.max(0, q.maxRequests - b.stamps.length),
          burstRemaining: b.burst,
          resetAtMs: (b.stamps[0] !== undefined ? b.stamps[0] : now) + q.windowMs,
          retryAfterMs: 0
        };
      }
      const neededBurst = c - room;
      if (neededBurst <= b.burst) {
        for (let i = 0; i < room; i++) b.stamps.push(now);
        b.burst -= neededBurst;
        return {
          allowed: true,
          remaining: Math.max(0, q.maxRequests - b.stamps.length),
          burstRemaining: b.burst,
          resetAtMs: (b.stamps[0] !== undefined ? b.stamps[0] : now) + q.windowMs,
          retryAfterMs: 0
        };
      }
      const oldest = b.stamps[0] !== undefined ? b.stamps[0] : now;
      return {
        allowed: false,
        remaining: room,
        burstRemaining: b.burst,
        resetAtMs: oldest + q.windowMs,
        retryAfterMs: Math.max(1, oldest + q.windowMs - now)
      };
    },

    verifyIncomingSignature(secret, body, sigHeader, toleranceSec) {
      const tol = toleranceSec || 300;
      if (!sigHeader || typeof sigHeader !== 'string') return false;
      const segs = sigHeader.split(',');
      let tsVal = NaN;
      let hexVal = '';
      for (let i = 0; i < segs.length; i++) {
        const eq = segs[i].indexOf('=');
        if (eq > 0) {
          const k = segs[i].slice(0, eq).trim();
          const v = segs[i].slice(eq + 1).trim();
          if (k === 't') tsVal = Number(v);
          if (k === 'v1') hexVal = v;
        }
      }
      if (!Number.isFinite(tsVal) || !hexVal) return false;
      const nowSec = Math.floor(nowFn() / 1000);
      if (Math.abs(nowSec - tsVal) > tol) return false;
      const serialized = typeof body === 'string' ? body : JSON.stringify(body);
      const expectedHex = createHmac('sha256', secret).update(tsVal + '.' + serialized).digest('hex');
      const a = Buffer.from(hexVal, 'hex');
      const b = Buffer.from(expectedHex, 'hex');
      if (a.length !== b.length) return false;
      return timingSafeEqual(a, b);
    },

    publish(tenantId, eventType, payload) {
      const now = nowFn();
      const ids = [];
      const epKeys = Object.keys(endpoints);
      for (let i = 0; i < epKeys.length; i++) {
        const ep = endpoints[epKeys[i]];
        if (ep.enabled && ep.tenantId === tenantId) {
          let subscribed = false;
          for (let j = 0; j < ep.events.length; j++) {
            if (ep.events[j] === '*' || ep.events[j] === eventType) {
              subscribed = true;
              break;
            }
          }
          if (subscribed) {
            const dId = tenantId + ':' + ep.id + ':' + eventType + ':' + now + ':' + pendingQueue.length;
            pendingQueue.push({
              deliveryId: dId,
              tenantId,
              endpointId: ep.id,
              url: ep.url,
              secret: ep.secret,
              eventType,
              payload,
              attempts: 0,
              nextAttemptAtMs: now,
              lastError: null
            });
            ids.push(dId);
          }
        }
      }
      return ids;
    },

    async flushQueue(replayTenantId, doReplayFirst) {
      const now = nowFn();
      if (doReplayFirst) {
        const keptDlq = [];
        for (let i = 0; i < dlq.length; i++) {
          if (!replayTenantId || dlq[i].tenantId === replayTenantId) {
            pendingQueue.push({
              deliveryId: dlq[i].deliveryId,
              tenantId: dlq[i].tenantId,
              endpointId: dlq[i].endpointId,
              url: dlq[i].url,
              secret: dlq[i].secret,
              eventType: dlq[i].eventType,
              payload: dlq[i].payload,
              attempts: 0,
              nextAttemptAtMs: now,
              lastError: null
            });
          } else {
            keptDlq.push(dlq[i]);
          }
        }
        dlq = keptDlq;
      }

      const out = [];
      const nextQ = [];
      for (let i = 0; i < pendingQueue.length; i++) {
        const job = pendingQueue[i];
        if (job.nextAttemptAtMs > now) {
          nextQ.push(job);
          continue;
        }
        const qCfg = quotas[job.tenantId] || { windowMs: winMs, maxRequests: maxReq, burstAllowance: burstCap };
        if (!buckets[job.tenantId]) {
          buckets[job.tenantId] = { stamps: [], burst: qCfg.burstAllowance };
        }
        const b = buckets[job.tenantId];
        const cutoff = now - qCfg.windowMs;
        while (b.stamps.length > 0 && b.stamps[0] <= cutoff) {
          b.stamps.shift();
        }
        if (b.stamps.length === 0) {
          b.burst = qCfg.burstAllowance;
        }
        let permitted = false;
        let retryMs = 0;
        const room = Math.max(0, qCfg.maxRequests - b.stamps.length);
        if (1 <= room) {
          b.stamps.push(now);
          permitted = true;
        } else if (1 <= b.burst) {
          b.burst -= 1;
          permitted = true;
        } else {
          const oldest = b.stamps[0] !== undefined ? b.stamps[0] : now;
          retryMs = Math.max(1, oldest + qCfg.windowMs - now);
        }

        if (!permitted) {
          job.nextAttemptAtMs = now + retryMs;
          nextQ.push(job);
          out.push({ deliveryId: job.deliveryId, status: 'throttled', retryAtMs: job.nextAttemptAtMs });
          continue;
        }

        job.attempts += 1;
        const tsSec = Math.floor(now / 1000);
        const bodyStr = typeof job.payload === 'string' ? job.payload : JSON.stringify(job.payload);
        const sigHex = createHmac('sha256', job.secret).update(tsSec + '.' + bodyStr).digest('hex');
        const sigHdr = 't=' + tsSec + ',v1=' + sigHex;

        let failReason = null;
        try {
          const resp = await transportFn({
            deliveryId: job.deliveryId,
            url: job.url,
            headers: {
              'content-type': 'application/json',
              'x-webhook-signature': sigHdr,
              'x-webhook-event': job.eventType,
              'x-delivery-attempt': String(job.attempts)
            },
            body: bodyStr
          });
          if (resp && resp.status >= 200 && resp.status < 300) {
            totalDelivered += 1;
            out.push({ deliveryId: job.deliveryId, status: 'delivered', attempts: job.attempts });
          } else {
            failReason = 'HTTP_' + (resp ? resp.status : 0);
          }
        } catch (err) {
          failReason = err && err.message ? err.message : 'TRANSPORT_ERROR';
        }

        if (failReason) {
          job.lastError = failReason;
          if (job.attempts >= retryLimit) {
            dlq.push({
              deliveryId: job.deliveryId,
              tenantId: job.tenantId,
              endpointId: job.endpointId,
              url: job.url,
              secret: job.secret,
              eventType: job.eventType,
              payload: job.payload,
              attempts: job.attempts,
              nextAttemptAtMs: job.nextAttemptAtMs,
              lastError: failReason,
              deadLetteredAtMs: now
            });
            out.push({ deliveryId: job.deliveryId, status: 'dead_lettered', attempts: job.attempts, error: failReason });
          } else {
            const backoff = Math.min(capDelay, initDelay * Math.pow(2, Math.max(0, job.attempts - 1)));
            job.nextAttemptAtMs = now + backoff;
            nextQ.push(job);
            out.push({ deliveryId: job.deliveryId, status: 'retry', attempts: job.attempts, retryAtMs: job.nextAttemptAtMs });
          }
        }
      }
      pendingQueue = nextQ;
      return out;
    },

    getSnapshot() {
      return {
        queuedCount: pendingQueue.length,
        deadLetterCount: dlq.length,
        deliveredCount: totalDelivered,
        endpointCount: Object.keys(endpoints).length,
        deadLetters: dlq.slice()
      };
    }
  };
}
