import * as stripeLib from "stripe";

export type InvoiceStatus = "draft" | "issued" | "paid" | "overdue";
export type InvoiceTier = "starter" | "growth" | "scale";

export interface InvoiceRecord {
  id: string;
  label: string;
  amount: number;
  units: number;
  region: string;
  tier: InvoiceTier;
  status: InvoiceStatus;
  active: boolean;
  priority?: number;
}

export interface InvoiceSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  starter: 1.0,
  growth: 0.92,
  scale: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  na: 0.04,
  emea: 0.08,
  latam: 0.06,
  apac: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidInvoice(charge: InvoiceRecord): boolean {
  if (!charge || !charge.id) {
    return false;
  }
  return charge.amount >= 0 && charge.units > 0;
}

export function computeBaseValue(charge: InvoiceRecord): number {
  if (!isValidInvoice(charge)) {
    return 0;
  }
  return roundMetric(charge.amount * charge.units);
}

export function resolveTierMultiplier(tier: InvoiceTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveInvoices(charges: readonly InvoiceRecord[]): InvoiceRecord[] {
  return charges.filter((entry) => entry.active && entry.status !== "overdue");
}

export function collectInvoiceWarnings(charges: readonly InvoiceRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of charges) {
    if (!isValidInvoice(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.units > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(charge: InvoiceRecord): number {
  const base = computeBaseValue(charge);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(charge.tier);
  const surcharge = discounted * resolveRegionRate(charge.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(charges: readonly InvoiceRecord[]): Record<string, InvoiceRecord[]> {
  const grouped: Record<string, InvoiceRecord[]> = {};
  for (const entry of charges) {
    const key = entry.region || "na";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopInvoices(charges: readonly InvoiceRecord[], limit = 5): InvoiceRecord[] {
  return [...charges]
    .filter((entry) => isValidInvoice(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(charges: readonly InvoiceRecord[], ratio = 0.9): number {
  const values = charges
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function buildRegionBreakdown(charges: readonly InvoiceRecord[]): Record<string, InvoiceSummary> {
  const grouped = groupByRegion(charges);
  const breakdown: Record<string, InvoiceSummary> = {};
  for (const [region, list] of Object.entries(grouped)) {
    breakdown[region] = summarizeInvoices(list);
  }
  return breakdown;
}

export function detectStatusCounts(charges: readonly InvoiceRecord[]): Record<string, number> {
  const counts: Record<string, number> = {
    draft: 0,
    issued: 0,
    paid: 0,
    overdue: 0,
  };
  for (const entry of charges) {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1;
  }
  return counts;
}

export function paginateInvoices(charges: readonly InvoiceRecord[], page = 1, pageSize = 20) {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, Math.min(100, pageSize));
  const start = (safePage - 1) * safeSize;
  const rows = charges.slice(start, start + safeSize);
  return {
    page: safePage,
    pageSize: safeSize,
    totalItems: charges.length,
    totalPages: Math.max(1, Math.ceil(charges.length / safeSize)),
    rows,
  };
}

export function summarizeInvoices(charges: readonly InvoiceRecord[], options: { regionFactor?: boolean; tier?: string } = {}): InvoiceSummary {
  const validRows = charges.filter((entry) => isValidInvoice(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "overdue");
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
    warnings: charges.length === 0 ? ["No records provided"] : [],
  };
}

export class InvoiceService {
  private records: InvoiceRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly InvoiceRecord[] = [], defaultRegion: string = "na") {
    this.records = initial.filter((entry) => isValidInvoice(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: InvoiceRecord): boolean {
    if (!isValidInvoice(entry)) {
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

  getActive(): InvoiceRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "overdue");
  }

  getSummary(): InvoiceSummary {
    return summarizeInvoices(this.records);
  }
}

export class InvoiceReportBuilder {
  private readonly service: InvoiceService;

  constructor(service: InvoiceService) {
    this.service = service;
  }

  generateExecutiveSnapshot() {
    const active = this.service.getActive();
    const summary = this.service.getSummary();
    const top = rankTopInvoices(active, 3);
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
