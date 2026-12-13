export type TicketStatus = "new" | "triaged" | "waiting" | "resolved";
export type TicketTier = "low" | "normal" | "high";

export interface TicketRecord {
  id: string;
  label: string;
  slaMinutes: number;
  escalations: number;
  region: string;
  tier: TicketTier;
  status: TicketStatus;
  active: boolean;
  priority?: number;
}

export interface TicketSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  low: 1.0,
  normal: 0.92,
  high: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  billing: 0.04,
  tech: 0.08,
  security: 0.06,
  account: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidTicket(reply: TicketRecord): boolean {
  if (!reply || !reply.id) {
    return false;
  }
  return reply.slaMinutes >= 0 && reply.escalations > 0;
}

export function computeBaseValue(reply: TicketRecord): number {
  if (!isValidTicket(reply)) {
    return 0;
  }
  return roundMetric(reply.slaMinutes * reply.escalations);
}

export function resolveTierMultiplier(tier: TicketTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveTickets(replies: readonly TicketRecord[]): TicketRecord[] {
  return replies.filter((entry) => entry.active && entry.status !== "resolved");
}

export function collectTicketWarnings(replies: readonly TicketRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of replies) {
    if (!isValidTicket(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.escalations > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(reply: TicketRecord): number {
  const base = computeBaseValue(reply);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(reply.tier);
  const surcharge = discounted * resolveRegionRate(reply.region);
  return roundMetric(discounted + surcharge);
}

export function summarizeTickets(replies: readonly TicketRecord[], options: { regionFactor?: boolean; tier?: string } = {}): TicketSummary {
  const validRows = replies.filter((entry) => isValidTicket(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "resolved");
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
    warnings: replies.length === 0 ? ["No records provided"] : [],
  };
}

export class TicketService {
  private records: TicketRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly TicketRecord[] = [], defaultRegion: string = "billing") {
    this.records = initial.filter((entry) => isValidTicket(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: TicketRecord): boolean {
    if (!isValidTicket(entry)) {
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

  getActive(): TicketRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "resolved");
  }

  getSummary(): TicketSummary {
    return summarizeTickets(this.records);
  }
}
