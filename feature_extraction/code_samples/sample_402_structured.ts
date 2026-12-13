import * as stripeLib from "stripe";
import dayjs from "dayjs";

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
