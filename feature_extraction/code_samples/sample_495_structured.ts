import * as joseLib from "jose";
import { v4 as createId } from "uuid";

export type IdentityStatus = "valid" | "mfa_pending" | "locked" | "revoked";
export type IdentityTier = "member" | "admin" | "owner";

export interface IdentityRecord {
  id: string;
  label: string;
  riskScore: number;
  attempts: number;
  region: string;
  tier: IdentityTier;
  status: IdentityStatus;
  active: boolean;
  priority?: number;
}

export interface IdentitySummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  member: 1.0,
  admin: 0.92,
  owner: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  web: 0.04,
  ios: 0.08,
  android: 0.06,
  cli: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidIdentity(session: IdentityRecord): boolean {
  if (!session || !session.id) {
    return false;
  }
  return session.riskScore >= 0 && session.attempts > 0;
}

export function computeBaseValue(session: IdentityRecord): number {
  if (!isValidIdentity(session)) {
    return 0;
  }
  return roundMetric(session.riskScore * session.attempts);
}

export function resolveTierMultiplier(tier: IdentityTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveIdentitys(sessions: readonly IdentityRecord[]): IdentityRecord[] {
  return sessions.filter((entry) => entry.active && entry.status !== "revoked");
}

export function collectIdentityWarnings(sessions: readonly IdentityRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of sessions) {
    if (!isValidIdentity(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.attempts > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(session: IdentityRecord): number {
  const base = computeBaseValue(session);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(session.tier);
  const surcharge = discounted * resolveRegionRate(session.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(sessions: readonly IdentityRecord[]): Record<string, IdentityRecord[]> {
  const grouped: Record<string, IdentityRecord[]> = {};
  for (const entry of sessions) {
    const key = entry.region || "web";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopIdentitys(sessions: readonly IdentityRecord[], limit = 5): IdentityRecord[] {
  return [...sessions]
    .filter((entry) => isValidIdentity(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(sessions: readonly IdentityRecord[], ratio = 0.9): number {
  const values = sessions
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function summarizeIdentitys(sessions: readonly IdentityRecord[], options: { regionFactor?: boolean; tier?: string } = {}): IdentitySummary {
  const validRows = sessions.filter((entry) => isValidIdentity(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "revoked");
  const grossTotal = roundMetric(
    activeRows.reduce((sum, entry) => sum + computeBaseValue(entry), 0)
  );
  const adjustedTotal = roundMetric(
    activeRows.reduce((sum, entry) => {
      const base = computeBaseValue(entry);
      const mult = resolveTierMultiplier(options.tier ?? entry.tier);
      const rate = options.regionFactor === false ? 0 : resolveRegionRate(entry.region);
      return sum + base * mult * (1 + rate);
    }, 0)
  );

  return {
    count: validRows.length,
    activeCount: activeRows.length,
    grossTotal,
    adjustedTotal,
    warnings: sessions.length === 0 ? ["No records provided"] : [],
  };
}

export class IdentityService {
  private records: IdentityRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly IdentityRecord[] = [], defaultRegion: string = "web") {
    this.records = initial.filter((entry) => isValidIdentity(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: IdentityRecord): boolean {
    if (!isValidIdentity(entry)) {
      return false;
    }
    const normalized = { ...entry, region: entry.region || this.defaultRegion };
    this.records.push(normalized);
    return true;
  }

  removeById(id: string): boolean {
    const before = this.records.length;
    this.records = this.records.filter((entry) => entry.id !== id);
    return this.records.length < before;
  }

  getActive(): IdentityRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "revoked");
  }

  getSummary(): IdentitySummary {
    return summarizeIdentitys(this.records);
  }
}
