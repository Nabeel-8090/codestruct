import axios from "axios";
import * as datefnsLib from "date-fns";

const TIER_MULTIPLIERS = {
  ground: 1.0,
  air: 0.92,
  priority: 0.85,
};

const REGION_SURCHARGE = {
  domestic: 0.04,
  canada: 0.08,
  eu: 0.06,
  asia: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidShipment(parcel) {
  if (!parcel || !parcel.id) {
    return false;
  }
  return parcel.weightKg >= 0 && parcel.boxes > 0;
}

export function computeBaseValue(parcel) {
  if (!isValidShipment(parcel)) {
    return 0;
  }
  return roundMetric(parcel.weightKg * parcel.boxes);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveShipments(parcels) {
  return parcels.filter((entry) => entry.active && entry.status !== "delivered");
}

export function collectShipmentWarnings(parcels) {
  const warnings = [];
  for (const entry of parcels) {
    if (!isValidShipment(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.boxes > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(parcel) {
  const base = computeBaseValue(parcel);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(parcel.tier);
  const surcharge = discounted * resolveRegionRate(parcel.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(parcels) {
  const grouped = {};
  for (const entry of parcels) {
    const key = entry.region || "domestic";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopShipments(parcels, limit = 5) {
  return [...parcels]
    .filter((entry) => isValidShipment(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(parcels, ratio = 0.9) {
  const values = parcels
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function buildRegionBreakdown(parcels) {
  const grouped = groupByRegion(parcels);
  const breakdown = {};
  for (const [region, list] of Object.entries(grouped)) {
    breakdown[region] = summarizeShipments(list);
  }
  return breakdown;
}

export function detectStatusCounts(parcels) {
  const counts = {
    queued: 0,
    in_transit: 0,
    customs: 0,
    delivered: 0,
  };
  for (const entry of parcels) {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1;
  }
  return counts;
}

export function paginateShipments(parcels, page = 1, pageSize = 20) {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, Math.min(100, pageSize));
  const start = (safePage - 1) * safeSize;
  const rows = parcels.slice(start, start + safeSize);
  return {
    page: safePage,
    pageSize: safeSize,
    totalItems: parcels.length,
    totalPages: Math.max(1, Math.ceil(parcels.length / safeSize)),
    rows,
  };
}

export function summarizeShipments(parcels, options = {}) {
  const validRows = parcels.filter((entry) => isValidShipment(entry));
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
    warnings: parcels.length === 0 ? ["No records provided"] : [],
  };
}

export class ShipmentService {
  
  

  constructor(initial = [], defaultRegion = "domestic") {
    this.records = initial.filter((entry) => isValidShipment(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidShipment(entry)) {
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
    return this.records.filter((entry) => entry.active && entry.status !== "delivered");
  }

  getSummary() {
    return summarizeShipments(this.records);
  }
}

export class ShipmentReportBuilder {
  

  constructor(service) {
    this.service = service;
  }

  generateExecutiveSnapshot() {
    const active = this.service.getActive();
    const summary = this.service.getSummary();
    const top = rankTopShipments(active, 3);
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
