export type WebhookStatus = "queued" | "sent" | "retrying" | "dead_letter";
export type WebhookTier = "standard" | "priority" | "realtime";

export interface WebhookRecord {
  id: string;
  label: string;
  payloadBytes: number;
  attempts: number;
  region: string;
  tier: WebhookTier;
  status: WebhookStatus;
  active: boolean;
  priority?: number;
}

export interface WebhookSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  standard: 1.0,
  priority: 0.92,
  realtime: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  us: 0.04,
  eu: 0.08,
  sg: 0.06,
  br: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidWebhook(delivery: WebhookRecord): boolean {
  if (!delivery || !delivery.id) {
    return false;
  }
  return delivery.payloadBytes >= 0 && delivery.attempts > 0;
}

export function computeBaseValue(delivery: WebhookRecord): number {
  if (!isValidWebhook(delivery)) {
    return 0;
  }
  return roundMetric(delivery.payloadBytes * delivery.attempts);
}

export function resolveTierMultiplier(tier: WebhookTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveWebhooks(deliveries: readonly WebhookRecord[]): WebhookRecord[] {
  return deliveries.filter((entry) => entry.active && entry.status !== "dead_letter");
}

export function collectWebhookWarnings(deliveries: readonly WebhookRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of deliveries) {
    if (!isValidWebhook(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.attempts > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(delivery: WebhookRecord): number {
  const base = computeBaseValue(delivery);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(delivery.tier);
  const surcharge = discounted * resolveRegionRate(delivery.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(deliveries: readonly WebhookRecord[]): Record<string, WebhookRecord[]> {
  const grouped: Record<string, WebhookRecord[]> = {};
  for (const entry of deliveries) {
    const key = entry.region || "us";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopWebhooks(deliveries: readonly WebhookRecord[], limit = 5): WebhookRecord[] {
  return [...deliveries]
    .filter((entry) => isValidWebhook(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(deliveries: readonly WebhookRecord[], ratio = 0.9): number {
  const values = deliveries
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function buildRegionBreakdown(deliveries: readonly WebhookRecord[]): Record<string, WebhookSummary> {
  const grouped = groupByRegion(deliveries);
  const breakdown: Record<string, WebhookSummary> = {};
  for (const [region, list] of Object.entries(grouped)) {
    breakdown[region] = summarizeWebhooks(list);
  }
  return breakdown;
}

export function detectStatusCounts(deliveries: readonly WebhookRecord[]): Record<string, number> {
  const counts: Record<string, number> = {
    queued: 0,
    sent: 0,
    retrying: 0,
    dead_letter: 0,
  };
  for (const entry of deliveries) {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1;
  }
  return counts;
}

export function paginateWebhooks(deliveries: readonly WebhookRecord[], page = 1, pageSize = 20) {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, Math.min(100, pageSize));
  const start = (safePage - 1) * safeSize;
  const rows = deliveries.slice(start, start + safeSize);
  return {
    page: safePage,
    pageSize: safeSize,
    totalItems: deliveries.length,
    totalPages: Math.max(1, Math.ceil(deliveries.length / safeSize)),
    rows,
  };
}

export function summarizeWebhooks(deliveries: readonly WebhookRecord[], options: { regionFactor?: boolean; tier?: string } = {}): WebhookSummary {
  const validRows = deliveries.filter((entry) => isValidWebhook(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "dead_letter");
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
    warnings: deliveries.length === 0 ? ["No records provided"] : [],
  };
}

export class WebhookService {
  private records: WebhookRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly WebhookRecord[] = [], defaultRegion: string = "us") {
    this.records = initial.filter((entry) => isValidWebhook(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: WebhookRecord): boolean {
    if (!isValidWebhook(entry)) {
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

  getActive(): WebhookRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "dead_letter");
  }

  getSummary(): WebhookSummary {
    return summarizeWebhooks(this.records);
  }
}

export class WebhookReportBuilder {
  private readonly service: WebhookService;

  constructor(service: WebhookService) {
    this.service = service;
  }

  generateExecutiveSnapshot() {
    const active = this.service.getActive();
    const summary = this.service.getSummary();
    const top = rankTopWebhooks(active, 3);
    const p90 = calculatePercentile(active, 0.9);
    const statuses = detectStatusCounts(active);
    return {
      summary,
      topIds: top.map((r) => r.id),
      p90Adjusted: p90,
      statuses,
    };
  }
}
