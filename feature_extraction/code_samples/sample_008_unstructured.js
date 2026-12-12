const endpointBreakers = new Map();

export async function invokeApiWithResilience(
  url,
  method,
  headers,
  body,
  maxRetries,
  baseDelayMs,
  maxDelayMs,
  jitterRatio,
  failureLimit,
  openDurationMs,
  halfOpenLimit,
  retryCodes,
  transportFn,
  sleepFn,
  nowFn
) {
  const clock = nowFn || Date.now;
  const waiter = sleepFn || ((ms) => new Promise((r) => setTimeout(r, ms)));
  const codes = retryCodes || [408, 425, 429, 500, 502, 503, 504];
  const hostKey = String(url).split('?')[0];
  let st = endpointBreakers.get(hostKey);
  if (!st) {
    st = { mode: 'CLOSED', fails: 0, openedAt: 0, halfCalls: 0, halfWins: 0 };
    endpointBreakers.set(hostKey, st);
  }

  const maxTries = maxRetries !== undefined ? maxRetries : 3;
  const baseMs = baseDelayMs || 200;
  const capMs = maxDelayMs || 10000;
  const jit = jitterRatio !== undefined ? jitterRatio : 0.25;
  const failMax = failureLimit || 5;
  const coolMs = openDurationMs || 30000;
  const halfMax = halfOpenLimit || 2;
  let lastErr = null;

  for (let i = 0; i <= maxTries; i++) {
    if (st.mode === 'OPEN') {
      if (clock() - st.openedAt >= coolMs) {
        st.mode = 'HALF_OPEN';
        st.halfCalls = 0;
        st.halfWins = 0;
      } else {
        const e = new Error('Circuit open for ' + hostKey);
        e.code = 'CIRCUIT_OPEN';
        e.retryAt = st.openedAt + coolMs;
        throw e;
      }
    }
    if (st.mode === 'HALF_OPEN') {
      if (st.halfCalls >= halfMax) {
        const e2 = new Error('Half-open saturated for ' + hostKey);
        e2.code = 'CIRCUIT_OPEN';
        throw e2;
      }
      st.halfCalls++;
    }

    try {
      const resp = await transportFn(url, { method: method || 'GET', headers: headers || {}, body });
      if (resp && resp.ok) {
        if (st.mode === 'HALF_OPEN') {
          st.halfWins++;
          if (st.halfWins >= halfMax) {
            st.mode = 'CLOSED';
            st.fails = 0;
            st.openedAt = 0;
            st.halfCalls = 0;
            st.halfWins = 0;
          }
        } else {
          st.fails = 0;
        }
        return resp;
      }

      const status = resp ? resp.status : 0;
      let shouldRetry = false;
      for (let k = 0; k < codes.length; k++) {
        if (codes[k] === status) {
          shouldRetry = true;
          break;
        }
      }
      if (!shouldRetry) {
        if (st.mode === 'HALF_OPEN') {
          st.halfWins++;
          if (st.halfWins >= halfMax) {
            st.mode = 'CLOSED';
            st.fails = 0;
            st.openedAt = 0;
            st.halfCalls = 0;
            st.halfWins = 0;
          }
        } else {
          st.fails = 0;
        }
        return resp;
      }

      if (st.mode === 'HALF_OPEN') {
        st.mode = 'OPEN';
        st.openedAt = clock();
        st.halfCalls = 0;
        st.halfWins = 0;
      } else {
        st.fails++;
        if (st.fails >= failMax) {
          st.mode = 'OPEN';
          st.openedAt = clock();
          st.halfCalls = 0;
          st.halfWins = 0;
        }
      }

      lastErr = new Error('HTTP status ' + status);
      lastErr.status = status;
      if (i < maxTries) {
        let waitMs = null;
        const ra = resp.headers && resp.headers.get ? resp.headers.get('retry-after') : resp.headers && resp.headers['retry-after'];
        if (ra) {
          const sec = Number(ra);
          if (!Number.isNaN(sec) && Number.isFinite(sec) && sec >= 0) {
            waitMs = Math.round(sec * 1000);
          } else {
            const parsed = Date.parse(ra);
            if (!Number.isNaN(parsed)) {
              waitMs = Math.max(0, parsed - clock());
            }
          }
        }
        if (waitMs === null) {
          const rawExp = Math.min(capMs, baseMs * Math.pow(2, i));
          const delta = (Math.random() * 2 - 1) * rawExp * jit;
          waitMs = Math.max(0, Math.round(rawExp + delta));
        }
        await waiter(waitMs);
      }
    } catch (err) {
      if (err && err.code === 'CIRCUIT_OPEN') {
        throw err;
      }
      if (st.mode === 'HALF_OPEN') {
        st.mode = 'OPEN';
        st.openedAt = clock();
        st.halfCalls = 0;
        st.halfWins = 0;
      } else {
        st.fails++;
        if (st.fails >= failMax) {
          st.mode = 'OPEN';
          st.openedAt = clock();
          st.halfCalls = 0;
          st.halfWins = 0;
        }
      }
      lastErr = err;
      if (i < maxTries) {
        const rawExp2 = Math.min(capMs, baseMs * Math.pow(2, i));
        const delta2 = (Math.random() * 2 - 1) * rawExp2 * jit;
        const waitMs2 = Math.max(0, Math.round(rawExp2 + delta2));
        await waiter(waitMs2);
      }
    }
  }
  throw lastErr || new Error('API request exhausted retries');
}
