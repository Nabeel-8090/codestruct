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

export function filterActiveClinics(appointments) {
  return appointments.filter((entry) => entry.active && entry.status !== "missed");
}

export function collectClinicWarnings(appointments) {
  const warnings = [];
  for (const entry of appointments) {
    if (!isValidClinic(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.durationSlots > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(appointment) {
  const base = computeBaseValue(appointment);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(appointment.tier);
  const surcharge = discounted * resolveRegionRate(appointment.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(appointments) {
  const grouped = {};
  for (const entry of appointments) {
    const key = entry.region || "north";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopClinics(appointments, limit = 5) {
  return [...appointments]
    .filter((entry) => isValidClinic(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(appointments, ratio = 0.9) {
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

export class ClinicService {
  
  

  constructor(initial = [], defaultRegion = "north") {
    this.records = initial.filter((entry) => isValidClinic(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidClinic(entry)) {
      return false;
    }
    const normalized = { ...entry, region: entry.region || this.defaultRegion };
    this.records.push(normalized);
    return true;
  }

  removeById(id) {
    const before = this.records.length;
    this.records = this.records.filter((entry) => entry.id !== id);
    return this.records.length < before;
  }

  getActive() {
    return this.records.filter((entry) => entry.active && entry.status !== "missed");
  }

  getSummary() {
    return summarizeClinics(this.records);
  }
}
