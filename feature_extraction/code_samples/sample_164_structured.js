import dayjs from "dayjs";
import * as luxonLib from "luxon";

const TIER_MULTIPLIERS = {
  basic: 1.0,
  flex: 0.92,
  premium: 0.85,
};

const REGION_SURCHARGE = {
  city: 0.04,
  resort: 0.08,
  airport: 0.06,
  suburb: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidBooking(reservation) {
  if (!reservation || !reservation.id) {
    return false;
  }
  return reservation.nightlyRate >= 0 && reservation.nights > 0;
}

export function computeBaseValue(reservation) {
  if (!isValidBooking(reservation)) {
    return 0;
  }
  return roundMetric(reservation.nightlyRate * reservation.nights);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveBookings(reservations) {
  return reservations.filter((entry) => entry.active && entry.status !== "cancelled");
}

export function collectBookingWarnings(reservations) {
  const warnings = [];
  for (const entry of reservations) {
    if (!isValidBooking(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.nights > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(reservation) {
  const base = computeBaseValue(reservation);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(reservation.tier);
  const surcharge = discounted * resolveRegionRate(reservation.region);
  return roundMetric(discounted + surcharge);
}

export function summarizeBookings(reservations, options = {}) {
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
