export interface SignatureHeader {
  readonly timestampSeconds: number;
  readonly signatures: readonly string[];
}

export interface WebhookVerificationConfig {
  readonly signingSecret: string;
  readonly toleranceSeconds: number;
  readonly idempotencyTtlSeconds: number;
  readonly signatureVersion: string;
}

export type VerificationStatus =
  | 'VERIFIED'
  | 'DUPLICATE_EVENT'
  | 'INVALID_HEADER'
  | 'STALE_TIMESTAMP'
  | 'SIGNATURE_MISMATCH';

export interface VerificationResult {
  readonly accepted: boolean;
  readonly status: VerificationStatus;
  readonly eventId?: string;
}

export interface IdempotencyRecord {
  readonly eventId: string;
  readonly recordedAtSeconds: number;
  readonly expiresAtSeconds: number;
}

export interface IdempotencyStore {
  hasActive(eventId: string, nowSeconds: number): boolean;
  save(record: IdempotencyRecord): void;
  purgeExpired(nowSeconds: number): number;
}

export interface HmacSigner {
  computeHex(secret: string, payload: string): string;
}

export class InMemoryIdempotencyStore implements IdempotencyStore {
  private readonly entries = new Map<string, IdempotencyRecord>();

  hasActive(eventId: string, nowSeconds: number): boolean {
    const existing = this.entries.get(eventId);
    if (!existing) {
      return false;
    }
    if (existing.expiresAtSeconds <= nowSeconds) {
      this.entries.delete(eventId);
      return false;
    }
    return true;
  }

  save(record: IdempotencyRecord): void {
    this.entries.set(record.eventId, record);
  }

  purgeExpired(nowSeconds: number): number {
    let removed = 0;
    for (const [key, entry] of this.entries.entries()) {
      if (entry.expiresAtSeconds <= nowSeconds) {
        this.entries.delete(key);
        removed += 1;
      }
    }
    return removed;
  }
}

export function constantTimeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function parseWebhookHeader(rawHeader: string, versionPrefix: string): SignatureHeader | null {
  if (!rawHeader.trim()) {
    return null;
  }
  let timestampSeconds: number | null = null;
  const signatures: string[] = [];

  for (const part of rawHeader.split(',')) {
    const [rawKey, rawValue] = part.split('=').map((token) => token.trim());
    if (!rawKey || !rawValue) {
      continue;
    }
    if (rawKey === 't') {
      const parsed = Number(rawValue);
      if (Number.isFinite(parsed) && parsed > 0) {
        timestampSeconds = Math.floor(parsed);
      }
    } else if (rawKey === versionPrefix) {
      signatures.push(rawValue.toLowerCase());
    }
  }

  if (timestampSeconds === null || signatures.length === 0) {
    return null;
  }
  return { timestampSeconds, signatures };
}

export class PaymentWebhookVerifier {
  constructor(
    private readonly config: WebhookVerificationConfig,
    private readonly signer: HmacSigner,
    private readonly idempotencyStore: IdempotencyStore
  ) {}

  verify(
    eventId: string,
    rawBody: string,
    signatureHeader: string,
    nowSeconds: number = Math.floor(Date.now() / 1000)
  ): VerificationResult {
    const parsedHeader = parseWebhookHeader(signatureHeader, this.config.signatureVersion);
    if (!parsedHeader) {
      return { accepted: false, status: 'INVALID_HEADER', eventId };
    }
    if (!this.isWithinTolerance(parsedHeader.timestampSeconds, nowSeconds)) {
      return { accepted: false, status: 'STALE_TIMESTAMP', eventId };
    }
    const signedPayload = `${parsedHeader.timestampSeconds}.${rawBody}`;
    const expectedHex = this.signer.computeHex(this.config.signingSecret, signedPayload).toLowerCase();
    const matched = parsedHeader.signatures.some((sig) => constantTimeHexEqual(sig, expectedHex));
    if (!matched) {
      return { accepted: false, status: 'SIGNATURE_MISMATCH', eventId };
    }
    if (this.idempotencyStore.hasActive(eventId, nowSeconds)) {
      return { accepted: false, status: 'DUPLICATE_EVENT', eventId };
    }
    this.idempotencyStore.save({
      eventId,
      recordedAtSeconds: nowSeconds,
      expiresAtSeconds: nowSeconds + this.config.idempotencyTtlSeconds,
    });
    return { accepted: true, status: 'VERIFIED', eventId };
  }

  private isWithinTolerance(headerTimestamp: number, nowSeconds: number): boolean {
    return Math.abs(nowSeconds - headerTimestamp) <= this.config.toleranceSeconds;
  }
}
