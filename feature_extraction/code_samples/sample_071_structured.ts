export type LoyaltyTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface PointsLedgerEntry {
  readonly id: string;
  readonly points: number;
  readonly earnedAtMs: number;
  readonly expiresAtMs: number;
  readonly redeemed: boolean;
}

export interface AccrualInput {
  readonly orderSubtotalCents: number;
  readonly tier: LoyaltyTier;
  readonly isBirthdayMonth: boolean;
  readonly promoMultiplier?: number;
}

export interface PointsSummary {
  readonly activePoints: number;
  readonly expiringSoonPoints: number;
  readonly expiredPoints: number;
  readonly nextTierThreshold: number | null;
}

const TIER_MULTIPLIERS: Record<LoyaltyTier, number> = { bronze: 1.0, silver: 1.25, gold: 1.5, platinum: 2.0 };
const TIER_NEXT_THRESHOLD: Record<LoyaltyTier, number | null> = { bronze: 1000, silver: 5000, gold: 15000, platinum: null };
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function calculateAccruedPoints(input: AccrualInput): number {
  if (input.orderSubtotalCents <= 0) return 0;
  const basePoints = Math.floor(input.orderSubtotalCents / 100);
  const birthdayBonus = input.isBirthdayMonth ? 1.2 : 1.0;
  const promoFactor = input.promoMultiplier && input.promoMultiplier > 1 ? input.promoMultiplier : 1.0;
  return Math.round(basePoints * TIER_MULTIPLIERS[input.tier] * birthdayBonus * promoFactor);
}

export function isEntryExpired(entry: PointsLedgerEntry, asOfMs: number): boolean {
  return entry.expiresAtMs <= asOfMs;
}

export function summarizeLoyaltyAccount(
  entries: readonly PointsLedgerEntry[],
  tier: LoyaltyTier,
  asOfMs: number
): PointsSummary {
  let activePoints = 0;
  let expiringSoonPoints = 0;
  let expiredPoints = 0;
  for (const entry of entries) {
    if (entry.redeemed || entry.points <= 0) continue;
    if (isEntryExpired(entry, asOfMs)) {
      expiredPoints += entry.points;
      continue;
    }
    activePoints += entry.points;
    if (entry.expiresAtMs - asOfMs <= THIRTY_DAYS_MS) expiringSoonPoints += entry.points;
  }
  return {
    activePoints,
    expiringSoonPoints,
    expiredPoints,
    nextTierThreshold: TIER_NEXT_THRESHOLD[tier],
  };
}
