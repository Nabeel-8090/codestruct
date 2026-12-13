import dayjs from "dayjs";

export type BookingStatus = "requested" | "confirmed" | "checked_in" | "cancelled";
export type BookingTier = "basic" | "flex" | "premium";

export interface BookingRecord {
  id: string;
  label: string;
  nightlyRate: number;
  nights: number;
  region: string;
  tier: BookingTier;
  status: BookingStatus;
  active: boolean;
  priority?: number;
}

export interface BookingSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  basic: 1.0,
  flex: 0.92,
  premium: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  city: 0.04,
  resort: 0.08,
  airport: 0.06,
  suburb: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidBooking(reservation: BookingRecord): boolean {
  if (!reservation || !reservation.id) {
    return false;
  }
  return reservation.nightlyRate >= 0 && reservation.nights > 0;
}

export function computeBaseValue(reservation: BookingRecord): number {
  if (!isValidBooking(reservation)) {
    return 0;
  }
  return roundMetric(reservation.nightlyRate * reservation.nights);
}

export function resolveTierMultiplier(tier: BookingTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveBookings(reservations: readonly BookingRecord[]): BookingRecord[] {
  return reservations.filter((entry) => entry.active && entry.status !== "cancelled");
}

export function collectBookingWarnings(reservations: readonly BookingRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of reservations) {
    if (!isValidBooking(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.nights > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(reservation: BookingRecord): number {
  const base = computeBaseValue(reservation);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(reservation.tier);
  const surcharge = discounted * resolveRegionRate(reservation.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(reservations: readonly BookingRecord[]): Record<string, BookingRecord[]> {
  const grouped: Record<string, BookingRecord[]> = {};
  for (const entry of reservations) {
    const key = entry.region || "city";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopBookings(reservations: readonly BookingRecord[], limit = 5): BookingRecord[] {
  return [...reservations]
    .filter((entry) => isValidBooking(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(reservations: readonly BookingRecord[], ratio = 0.9): number {
  const values = reservations
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function summarizeBookings(reservations: readonly BookingRecord[], options: { regionFactor?: boolean; tier?: string } = {}): BookingSummary {
  const validRows = reservations.filter((entry) => isValidBooking(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "cancelled");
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
    warnings: reservations.length === 0 ? ["No records provided"] : [],
  };
}

export class BookingService {
  private records: BookingRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly BookingRecord[] = [], defaultRegion: string = "city") {
    this.records = initial.filter((entry) => isValidBooking(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: BookingRecord): boolean {
    if (!isValidBooking(entry)) {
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

  getActive(): BookingRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "cancelled");
  }

  getSummary(): BookingSummary {
    return summarizeBookings(this.records);
  }
}
