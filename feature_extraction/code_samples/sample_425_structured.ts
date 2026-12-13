import lodash from "lodash";
import dayjs from "dayjs";

export type SprintStatus = "backlog" | "active" | "review" | "done";
export type SprintTier = "core" | "urgent" | "blocker";

export interface SprintRecord {
  id: string;
  label: string;
  storyPoints: number;
  estimateHours: number;
  region: string;
  tier: SprintTier;
  status: SprintStatus;
  active: boolean;
  priority?: number;
}

export interface SprintSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  core: 1.0,
  urgent: 0.92,
  blocker: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  web: 0.04,
  api: 0.08,
  mobile: 0.06,
  infra: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidSprint(ticket: SprintRecord): boolean {
  if (!ticket || !ticket.id) {
    return false;
  }
  return ticket.storyPoints >= 0 && ticket.estimateHours > 0;
}

export function computeBaseValue(ticket: SprintRecord): number {
  if (!isValidSprint(ticket)) {
    return 0;
  }
  return roundMetric(ticket.storyPoints * ticket.estimateHours);
}

export function resolveTierMultiplier(tier: SprintTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizeSprints(tickets: readonly SprintRecord[], options: { regionFactor?: boolean; tier?: string } = {}): SprintSummary {
  const validRows = tickets.filter((entry) => isValidSprint(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "done");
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
    warnings: tickets.length === 0 ? ["No records provided"] : [],
  };
}
