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
