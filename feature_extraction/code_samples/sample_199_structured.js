const TIER_MULTIPLIERS = {
  ach: 1.0,
  wire: 0.92,
  instant: 0.85,
};

const REGION_SURCHARGE = {
  usd: 0.04,
  eur: 0.08,
  gbp: 0.06,
  cad: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidPayout(transfer) {
  if (!transfer || !transfer.id) {
    return false;
  }
  return transfer.grossCents >= 0 && transfer.feeBasis > 0;
}

export function computeBaseValue(transfer) {
  if (!isValidPayout(transfer)) {
    return 0;
  }
  return roundMetric(transfer.grossCents * transfer.feeBasis);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActivePayouts(transfers) {
  return transfers.filter((entry) => entry.active && entry.status !== "returned");
}

export function collectPayoutWarnings(transfers) {
  const warnings = [];
  for (const entry of transfers) {
    if (!isValidPayout(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.feeBasis > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(transfer) {
  const base = computeBaseValue(transfer);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(transfer.tier);
  const surcharge = discounted * resolveRegionRate(transfer.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(transfers) {
  const grouped = {};
  for (const entry of transfers) {
    const key = entry.region || "usd";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopPayouts(transfers, limit = 5) {
  return [...transfers]
    .filter((entry) => isValidPayout(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(transfers, ratio = 0.9) {
  const values = transfers
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function buildRegionBreakdown(transfers) {
  const grouped = groupByRegion(transfers);
  const breakdown = {};
  for (const [region, list] of Object.entries(grouped)) {
    breakdown[region] = summarizePayouts(list);
  }
  return breakdown;
}

export function detectStatusCounts(transfers) {
  const counts = {
    pending: 0,
    clearing: 0,
    settled: 0,
    returned: 0,
  };
  for (const entry of transfers) {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1;
  }
  return counts;
}

export function paginatePayouts(transfers, page = 1, pageSize = 20) {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, Math.min(100, pageSize));
  const start = (safePage - 1) * safeSize;
  const rows = transfers.slice(start, start + safeSize);
  return {
    page: safePage,
    pageSize: safeSize,
    totalItems: transfers.length,
    totalPages: Math.max(1, Math.ceil(transfers.length / safeSize)),
    rows,
  };
}

export function summarizePayouts(transfers, options = {}) {
  const validRows = transfers.filter((entry) => isValidPayout(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "returned");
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
    warnings: transfers.length === 0 ? ["No records provided"] : [],
  };
}

export class PayoutService {
  
  

  constructor(initial = [], defaultRegion = "usd") {
    this.records = initial.filter((entry) => isValidPayout(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidPayout(entry)) {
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
    return this.records.filter((entry) => entry.active && entry.status !== "returned");
  }

  getSummary() {
    return summarizePayouts(this.records);
  }
}

export class PayoutReportBuilder {
  

  constructor(service) {
    this.service = service;
  }

  generateExecutiveSnapshot() {
    const active = this.service.getActive();
    const summary = this.service.getSummary();
    const top = rankTopPayouts(active, 3);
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
