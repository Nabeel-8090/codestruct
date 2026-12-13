import dayjs from "dayjs";
import lodash from "lodash";

const TIER_MULTIPLIERS = {
  read: 1.0,
  write: 0.92,
  admin: 0.85,
};

const REGION_SURCHARGE = {
  auth: 0.04,
  billing: 0.08,
  data: 0.06,
  infra: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidAudit(eventLog) {
  if (!eventLog || !eventLog.id) {
    return false;
  }
  return eventLog.severityRank >= 0 && eventLog.affectedRows > 0;
}

export function computeBaseValue(eventLog) {
  if (!isValidAudit(eventLog)) {
    return 0;
  }
  return roundMetric(eventLog.severityRank * eventLog.affectedRows);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveAudits(eventLogs) {
  return eventLogs.filter((entry) => entry.active && entry.status !== "archived");
}

export function collectAuditWarnings(eventLogs) {
  const warnings = [];
  for (const entry of eventLogs) {
    if (!isValidAudit(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.affectedRows > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(eventLog) {
  const base = computeBaseValue(eventLog);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(eventLog.tier);
  const surcharge = discounted * resolveRegionRate(eventLog.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(eventLogs) {
  const grouped = {};
  for (const entry of eventLogs) {
    const key = entry.region || "auth";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopAudits(eventLogs, limit = 5) {
  return [...eventLogs]
    .filter((entry) => isValidAudit(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(eventLogs, ratio = 0.9) {
  const values = eventLogs
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function summarizeAudits(eventLogs, options = {}) {
  const validRows = eventLogs.filter((entry) => isValidAudit(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "archived");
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
    warnings: eventLogs.length === 0 ? ["No records provided"] : [],
  };
}

export class AuditService {
  
  

  constructor(initial = [], defaultRegion = "auth") {
    this.records = initial.filter((entry) => isValidAudit(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidAudit(entry)) {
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
    return this.records.filter((entry) => entry.active && entry.status !== "archived");
  }

  getSummary() {
    return summarizeAudits(this.records);
  }
}
