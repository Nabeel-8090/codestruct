import axios from "axios";

export type OrderStatus = "pending" | "packed" | "shipped" | "delivered";
export type OrderTier = "standard" | "plus" | "enterprise";

export interface OrderRecord {
  id: string;
  label: string;
  unitPrice: number;
  quantity: number;
  region: string;
  tier: OrderTier;
  status: OrderStatus;
  active: boolean;
  priority?: number;
}

export interface OrderSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  standard: 1.0,
  plus: 0.92,
  enterprise: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  us: 0.04,
  eu: 0.08,
  uk: 0.06,
  apac: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidOrder(lineItem: OrderRecord): boolean {
  if (!lineItem || !lineItem.id) {
    return false;
  }
  return lineItem.unitPrice >= 0 && lineItem.quantity > 0;
}

export function computeBaseValue(lineItem: OrderRecord): number {
  if (!isValidOrder(lineItem)) {
    return 0;
  }
  return roundMetric(lineItem.unitPrice * lineItem.quantity);
}

export function resolveTierMultiplier(tier: OrderTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveOrders(lineItems: readonly OrderRecord[]): OrderRecord[] {
  return lineItems.filter((entry) => entry.active && entry.status !== "delivered");
}

export function collectOrderWarnings(lineItems: readonly OrderRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of lineItems) {
    if (!isValidOrder(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.quantity > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(lineItem: OrderRecord): number {
  const base = computeBaseValue(lineItem);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(lineItem.tier);
  const surcharge = discounted * resolveRegionRate(lineItem.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(lineItems: readonly OrderRecord[]): Record<string, OrderRecord[]> {
  const grouped: Record<string, OrderRecord[]> = {};
  for (const entry of lineItems) {
    const key = entry.region || "us";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopOrders(lineItems: readonly OrderRecord[], limit = 5): OrderRecord[] {
  return [...lineItems]
    .filter((entry) => isValidOrder(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(lineItems: readonly OrderRecord[], ratio = 0.9): number {
  const values = lineItems
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function buildRegionBreakdown(lineItems: readonly OrderRecord[]): Record<string, OrderSummary> {
  const grouped = groupByRegion(lineItems);
  const breakdown: Record<string, OrderSummary> = {};
  for (const [region, list] of Object.entries(grouped)) {
    breakdown[region] = summarizeOrders(list);
  }
  return breakdown;
}

export function detectStatusCounts(lineItems: readonly OrderRecord[]): Record<string, number> {
  const counts: Record<string, number> = {
    pending: 0,
    packed: 0,
    shipped: 0,
    delivered: 0,
  };
  for (const entry of lineItems) {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1;
  }
  return counts;
}

export function paginateOrders(lineItems: readonly OrderRecord[], page = 1, pageSize = 20) {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, Math.min(100, pageSize));
  const start = (safePage - 1) * safeSize;
  const rows = lineItems.slice(start, start + safeSize);
  return {
    page: safePage,
    pageSize: safeSize,
    totalItems: lineItems.length,
    totalPages: Math.max(1, Math.ceil(lineItems.length / safeSize)),
    rows,
  };
}

export function summarizeOrders(lineItems: readonly OrderRecord[], options: { regionFactor?: boolean; tier?: string } = {}): OrderSummary {
  const validRows = lineItems.filter((entry) => isValidOrder(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "delivered");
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
    warnings: lineItems.length === 0 ? ["No records provided"] : [],
  };
}

export class OrderService {
  private records: OrderRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly OrderRecord[] = [], defaultRegion: string = "us") {
    this.records = initial.filter((entry) => isValidOrder(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: OrderRecord): boolean {
    if (!isValidOrder(entry)) {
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

  getActive(): OrderRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "delivered");
  }

  getSummary(): OrderSummary {
    return summarizeOrders(this.records);
  }
}

export class OrderReportBuilder {
  private readonly service: OrderService;

  constructor(service: OrderService) {
    this.service = service;
  }

  generateExecutiveSnapshot() {
    const active = this.service.getActive();
    const summary = this.service.getSummary();
    const top = rankTopOrders(active, 3);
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
