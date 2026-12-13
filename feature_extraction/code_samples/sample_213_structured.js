import axios from "axios";
import { v4 as createId } from "uuid";

const TIER_MULTIPLIERS = {
  private: 1.0,
  team: 0.92,
  public: 0.85,
};

const REGION_SURCHARGE = {
  s3_us: 0.04,
  s3_eu: 0.08,
  gcs_us: 0.06,
  gcs_ap: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidDocument(revision) {
  if (!revision || !revision.id) {
    return false;
  }
  return revision.byteSize >= 0 && revision.chunks > 0;
}

export function computeBaseValue(revision) {
  if (!isValidDocument(revision)) {
    return 0;
  }
  return roundMetric(revision.byteSize * revision.chunks);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveDocuments(revisions) {
  return revisions.filter((entry) => entry.active && entry.status !== "expired");
}

export function collectDocumentWarnings(revisions) {
  const warnings = [];
  for (const entry of revisions) {
    if (!isValidDocument(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.chunks > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(revision) {
  const base = computeBaseValue(revision);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(revision.tier);
  const surcharge = discounted * resolveRegionRate(revision.region);
  return roundMetric(discounted + surcharge);
}

export function summarizeDocuments(revisions, options = {}) {
  const validRows = revisions.filter((entry) => isValidDocument(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "expired");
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
    warnings: revisions.length === 0 ? ["No records provided"] : [],
  };
}

export class DocumentService {
  
  

  constructor(initial = [], defaultRegion = "s3_us") {
    this.records = initial.filter((entry) => isValidDocument(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidDocument(entry)) {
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
    return this.records.filter((entry) => entry.active && entry.status !== "expired");
  }

  getSummary() {
    return summarizeDocuments(this.records);
  }
}
