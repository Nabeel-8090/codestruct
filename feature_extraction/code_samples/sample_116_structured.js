import axios from "axios";
import * as cryptojsLib from "crypto-js";

const TIER_MULTIPLIERS = {
  standard: 1.0,
  priority: 0.92,
  realtime: 0.85,
};

const REGION_SURCHARGE = {
  us: 0.04,
  eu: 0.08,
  sg: 0.06,
  br: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidWebhook(delivery) {
  if (!delivery || !delivery.id) {
    return false;
  }
  return delivery.payloadBytes >= 0 && delivery.attempts > 0;
}

export function computeBaseValue(delivery) {
  if (!isValidWebhook(delivery)) {
    return 0;
  }
  return roundMetric(delivery.payloadBytes * delivery.attempts);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveWebhooks(deliveries) {
  return deliveries.filter((entry) => entry.active && entry.status !== "dead_letter");
}

export function collectWebhookWarnings(deliveries) {
  const warnings = [];
  for (const entry of deliveries) {
    if (!isValidWebhook(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.attempts > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(delivery) {
  const base = computeBaseValue(delivery);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(delivery.tier);
  const surcharge = discounted * resolveRegionRate(delivery.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(deliveries) {
  const grouped = {};
  for (const entry of deliveries) {
    const key = entry.region || "us";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopWebhooks(deliveries, limit = 5) {
  return [...deliveries]
    .filter((entry) => isValidWebhook(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(deliveries, ratio = 0.9) {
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

export function summarizeWebhooks(deliveries, options = {}) {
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
  
  

  constructor(initial = [], defaultRegion = "us") {
    this.records = initial.filter((entry) => isValidWebhook(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidWebhook(entry)) {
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
    return this.records.filter((entry) => entry.active && entry.status !== "dead_letter");
  }

  getSummary() {
    return summarizeWebhooks(this.records);
  }
}
