import dayjs from "dayjs";
import axios from "axios";

export type ClinicStatus = "scheduled" | "checked_in" | "completed" | "missed";
export type ClinicTier = "general" | "specialist" | "urgent";

export interface ClinicRecord {
  id: string;
  label: string;
  consultFee: number;
  durationSlots: number;
  region: string;
  tier: ClinicTier;
  status: ClinicStatus;
  active: boolean;
  priority?: number;
}

export interface ClinicSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  general: 1.0,
  specialist: 0.92,
  urgent: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  north: 0.04,
  south: 0.08,
  downtown: 0.06,
  west: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidClinic(appointment: ClinicRecord): boolean {
  if (!appointment || !appointment.id) {
    return false;
  }
  return appointment.consultFee >= 0 && appointment.durationSlots > 0;
}

export function computeBaseValue(appointment: ClinicRecord): number {
  if (!isValidClinic(appointment)) {
    return 0;
  }
  return roundMetric(appointment.consultFee * appointment.durationSlots);
}

export function resolveTierMultiplier(tier: ClinicTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveClinics(appointments: readonly ClinicRecord[]): ClinicRecord[] {
  return appointments.filter((entry) => entry.active && entry.status !== "missed");
}

export function collectClinicWarnings(appointments: readonly ClinicRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of appointments) {
    if (!isValidClinic(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.durationSlots > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(appointment: ClinicRecord): number {
  const base = computeBaseValue(appointment);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(appointment.tier);
  const surcharge = discounted * resolveRegionRate(appointment.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(appointments: readonly ClinicRecord[]): Record<string, ClinicRecord[]> {
  const grouped: Record<string, ClinicRecord[]> = {};
  for (const entry of appointments) {
    const key = entry.region || "north";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopClinics(appointments: readonly ClinicRecord[], limit = 5): ClinicRecord[] {
  return [...appointments]
    .filter((entry) => isValidClinic(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(appointments: readonly ClinicRecord[], ratio = 0.9): number {
  const values = appointments
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function buildRegionBreakdown(appointments: readonly ClinicRecord[]): Record<string, ClinicSummary> {
  const grouped = groupByRegion(appointments);
  const breakdown: Record<string, ClinicSummary> = {};
  for (const [region, list] of Object.entries(grouped)) {
    breakdown[region] = summarizeClinics(list);
  }
  return breakdown;
}

export function detectStatusCounts(appointments: readonly ClinicRecord[]): Record<string, number> {
  const counts: Record<string, number> = {
    scheduled: 0,
    checked_in: 0,
    completed: 0,
    missed: 0,
  };
  for (const entry of appointments) {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1;
  }
  return counts;
}

export function paginateClinics(appointments: readonly ClinicRecord[], page = 1, pageSize = 20) {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, Math.min(100, pageSize));
  const start = (safePage - 1) * safeSize;
  const rows = appointments.slice(start, start + safeSize);
  return {
    page: safePage,
    pageSize: safeSize,
    totalItems: appointments.length,
    totalPages: Math.max(1, Math.ceil(appointments.length / safeSize)),
    rows,
  };
}

export function summarizeClinics(appointments: readonly ClinicRecord[], options: { regionFactor?: boolean; tier?: string } = {}): ClinicSummary {
  const validRows = appointments.filter((entry) => isValidClinic(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "missed");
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
    warnings: appointments.length === 0 ? ["No records provided"] : [],
  };
}

export class ClinicService {
  private records: ClinicRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly ClinicRecord[] = [], defaultRegion: string = "north") {
    this.records = initial.filter((entry) => isValidClinic(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: ClinicRecord): boolean {
    if (!isValidClinic(entry)) {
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

  getActive(): ClinicRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "missed");
  }

  getSummary(): ClinicSummary {
    return summarizeClinics(this.records);
  }
}

export class ClinicReportBuilder {
  private readonly service: ClinicService;

  constructor(service: ClinicService) {
    this.service = service;
  }

  generateExecutiveSnapshot() {
    const active = this.service.getActive();
    const summary = this.service.getSummary();
    const top = rankTopClinics(active, 3);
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
