import lodash from "lodash";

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

export function filterActiveSprints(tickets: readonly SprintRecord[]): SprintRecord[] {
  return tickets.filter((entry) => entry.active && entry.status !== "done");
}

export function collectSprintWarnings(tickets: readonly SprintRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of tickets) {
    if (!isValidSprint(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.estimateHours > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(ticket: SprintRecord): number {
  const base = computeBaseValue(ticket);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(ticket.tier);
  const surcharge = discounted * resolveRegionRate(ticket.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(tickets: readonly SprintRecord[]): Record<string, SprintRecord[]> {
  const grouped: Record<string, SprintRecord[]> = {};
  for (const entry of tickets) {
    const key = entry.region || "web";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopSprints(tickets: readonly SprintRecord[], limit = 5): SprintRecord[] {
  return [...tickets]
    .filter((entry) => isValidSprint(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(tickets: readonly SprintRecord[], ratio = 0.9): number {
  const values = tickets
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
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

export class SprintService {
  private records: SprintRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly SprintRecord[] = [], defaultRegion: string = "web") {
    this.records = initial.filter((entry) => isValidSprint(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: SprintRecord): boolean {
    if (!isValidSprint(entry)) {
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

  getActive(): SprintRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "done");
  }

  getSummary(): SprintSummary {
    return summarizeSprints(this.records);
  }
}
