const TIER_MULTIPLIERS = {
  retail: 1.0,
  wholesale: 0.92,
  outlet: 0.85,
};

const REGION_SURCHARGE = {
  us: 0.04,
  ca: 0.08,
  uk: 0.06,
  fr: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidCatalog(variant) {
  if (!variant || !variant.id) {
    return false;
  }
  return variant.listPrice >= 0 && variant.stockUnits > 0;
}

export function computeBaseValue(variant) {
  if (!isValidCatalog(variant)) {
    return 0;
  }
  return roundMetric(variant.listPrice * variant.stockUnits);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveCatalogs(variants) {
  return variants.filter((entry) => entry.active && entry.status !== "flagged");
}

export function collectCatalogWarnings(variants) {
  const warnings = [];
  for (const entry of variants) {
    if (!isValidCatalog(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.stockUnits > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(variant) {
  const base = computeBaseValue(variant);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(variant.tier);
  const surcharge = discounted * resolveRegionRate(variant.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(variants) {
  const grouped = {};
  for (const entry of variants) {
    const key = entry.region || "us";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopCatalogs(variants, limit = 5) {
  return [...variants]
    .filter((entry) => isValidCatalog(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(variants, ratio = 0.9) {
  const values = variants
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function summarizeCatalogs(variants, options = {}) {
  const validRows = variants.filter((entry) => isValidCatalog(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "flagged");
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
    warnings: variants.length === 0 ? ["No records provided"] : [],
  };
}

export class CatalogService {
  
  

  constructor(initial = [], defaultRegion = "us") {
    this.records = initial.filter((entry) => isValidCatalog(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidCatalog(entry)) {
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
    return this.records.filter((entry) => entry.active && entry.status !== "flagged");
  }

  getSummary() {
    return summarizeCatalogs(this.records);
  }
}
