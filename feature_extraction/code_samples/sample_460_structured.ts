import dayjs from "dayjs";
import lodash from "lodash";

export type AuditStatus = "recorded" | "flagged" | "reviewed" | "archived";
export type AuditTier = "read" | "write" | "admin";

export interface AuditRecord {
  id: string;
  label: string;
  severityRank: number;
  affectedRows: number;
  region: string;
  tier: AuditTier;
  status: AuditStatus;
  active: boolean;
  priority?: number;
}

export interface AuditSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  read: 1.0,
  write: 0.92,
  admin: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  auth: 0.04,
  billing: 0.08,
  data: 0.06,
  infra: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidAudit(eventLog: AuditRecord): boolean {
  if (!eventLog || !eventLog.id) {
    return false;
  }
  return eventLog.severityRank >= 0 && eventLog.affectedRows > 0;
}

export function computeBaseValue(eventLog: AuditRecord): number {
  if (!isValidAudit(eventLog)) {
    return 0;
  }
  return roundMetric(eventLog.severityRank * eventLog.affectedRows);
}

export function resolveTierMultiplier(tier: AuditTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveAudits(eventLogs: readonly AuditRecord[]): AuditRecord[] {
  return eventLogs.filter((entry) => entry.active && entry.status !== "archived");
}

export function collectAuditWarnings(eventLogs: readonly AuditRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of eventLogs) {
    if (!isValidAudit(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.affectedRows > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(eventLog: AuditRecord): number {
  const base = computeBaseValue(eventLog);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(eventLog.tier);
  const surcharge = discounted * resolveRegionRate(eventLog.region);
  return roundMetric(discounted + surcharge);
}

export function summarizeAudits(eventLogs: readonly AuditRecord[], options: { regionFactor?: boolean; tier?: string } = {}): AuditSummary {
  const validRows = eventLogs.filter((entry) => isValidAudit(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "archived");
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
    warnings: eventLogs.length === 0 ? ["No records provided"] : [],
  };
}
