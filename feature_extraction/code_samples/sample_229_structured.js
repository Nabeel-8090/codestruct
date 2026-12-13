import dayjs from "dayjs";
import axios from "axios";

const TIER_MULTIPLIERS = {
  general: 1.0,
  specialist: 0.92,
  urgent: 0.85,
};

const REGION_SURCHARGE = {
  north: 0.04,
  south: 0.08,
  downtown: 0.06,
  west: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidClinic(appointment) {
  if (!appointment || !appointment.id) {
    return false;
  }
  return appointment.consultFee >= 0 && appointment.durationSlots > 0;
}

export function computeBaseValue(appointment) {
  if (!isValidClinic(appointment)) {
    return 0;
  }
  return roundMetric(appointment.consultFee * appointment.durationSlots);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizeClinics(appointments, options = {}) {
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
