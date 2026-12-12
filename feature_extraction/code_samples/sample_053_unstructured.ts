export interface WebhookReceipt {
  ok: boolean;
  code: string;
  eventId?: any;
  duplicate?: boolean;
  parsedTs?: number;
  debugInfo?: Record<string, any>;
}

const globalProcessedEvents: Record<string, { ts: number; exp: number; raw?: any }> = {};

export class LegacyWebhookProcessor {
  public secretKey: any;
  public fallbackSecret: any;
  public maxEntries: number;

  constructor(secretKey: any, fallbackSecret?: any, maxEntries?: number) {
    this.secretKey = secretKey;
    this.fallbackSecret = fallbackSecret;
    this.maxEntries = maxEntries || 500;
  }

  public processPaymentWebhook(
    eventId: any,
    payloadText: any,
    headerStr: any,
    toleranceSec: any,
    ttlSec: any,
    versionTag: any,
    hashFn: (secret: string, data: string) => string,
    currentEpoch?: number
  ): WebhookReceipt {
    const now = currentEpoch !== undefined ? currentEpoch : Math.floor(Date.now() / 1000);
    if (!headerStr || typeof headerStr !== 'string' || !payloadText) {
      return { ok: false, code: 'HEADER_MISSING', eventId };
    }

    const tokens = headerStr.split(',');
    let foundTs = -1;
    const foundSigs: string[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const piece = tokens[i].trim();
      const eqIdx = piece.indexOf('=');
      if (eqIdx > 0) {
        const k = piece.slice(0, eqIdx).trim();
        const v = piece.slice(eqIdx + 1).trim();
        if (k === 't') {
          const num = parseInt(v, 10);
          if (!isNaN(num)) {
            foundTs = num;
          }
        }
      }
    }
    const targetPrefix = versionTag ? String(versionTag) : 'v1';
    for (let j = 0; j < tokens.length; j++) {
      const piece = tokens[j].trim();
      const eqIdx = piece.indexOf('=');
      if (eqIdx > 0) {
        const k = piece.slice(0, eqIdx).trim();
        const v = piece.slice(eqIdx + 1).trim();
        if (k === targetPrefix && v.length > 0) {
          foundSigs.push(v.toLowerCase());
        }
      }
    }

    if (foundTs <= 0 || foundSigs.length === 0) {
      return { ok: false, code: 'MALFORMED_SIG_HEADER', eventId };
    }

    const tol = typeof toleranceSec === 'number' ? toleranceSec : 300;
    const delta = now - foundTs < 0 ? foundTs - now : now - foundTs;
    if (delta > tol) {
      return { ok: false, code: 'TIMESTAMP_OUT_OF_RANGE', eventId, parsedTs: foundTs };
    }

    const signedMsg = String(foundTs) + '.' + String(payloadText);
    const expectedPrimary = hashFn(String(this.secretKey || ''), signedMsg).toLowerCase();
    let sigMatched = false;

    for (let s = 0; s < foundSigs.length; s++) {
      const candidate = foundSigs[s];
      if (candidate.length === expectedPrimary.length && candidate.length > 0) {
        let acc = 0;
        for (let c = 0; c < candidate.length; c++) {
          acc |= candidate.charCodeAt(c) ^ expectedPrimary.charCodeAt(c);
        }
        if (acc === 0) {
          sigMatched = true;
          break;
        }
      }
    }

    if (!sigMatched && this.fallbackSecret) {
      const expectedSecondary = hashFn(String(this.fallbackSecret), signedMsg).toLowerCase();
      for (let s = 0; s < foundSigs.length; s++) {
        const candidate = foundSigs[s];
        if (candidate.length === expectedSecondary.length && candidate.length > 0) {
          let acc = 0;
          for (let c = 0; c < candidate.length; c++) {
            acc |= candidate.charCodeAt(c) ^ expectedSecondary.charCodeAt(c);
          }
          if (acc === 0) {
            sigMatched = true;
            break;
          }
        }
      }
    }

    if (!sigMatched) {
      return { ok: false, code: 'SIG_INVALID', eventId, parsedTs: foundTs };
    }

    const idKey = String(eventId || '');
    const keys = Object.keys(globalProcessedEvents);
    if (keys.length >= this.maxEntries) {
      for (let k = 0; k < keys.length; k++) {
        const entryKey = keys[k];
        if (globalProcessedEvents[entryKey].exp <= now) {
          delete globalProcessedEvents[entryKey];
        }
      }
    }

    if (globalProcessedEvents[idKey]) {
      if (globalProcessedEvents[idKey].exp > now) {
        return { ok: false, code: 'REPLAY_DETECTED', eventId: idKey, duplicate: true, parsedTs: foundTs };
      } else {
        delete globalProcessedEvents[idKey];
      }
    }

    const effectiveTtl = typeof ttlSec === 'number' ? ttlSec : 86400;
    globalProcessedEvents[idKey] = {
      ts: now,
      exp: now + effectiveTtl,
      raw: { headerStr, foundTs },
    };

    return { ok: true, code: 'ACCEPTED', eventId: idKey, duplicate: false, parsedTs: foundTs };
  }
}
