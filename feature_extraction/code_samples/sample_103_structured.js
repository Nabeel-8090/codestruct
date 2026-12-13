const TIER_MULTIPLIERS = {
  bronze: 1.0,
  silver: 0.92,
  gold: 0.85,
};

const REGION_SURCHARGE = {
  east: 0.04,
  west: 0.08,
  central: 0.06,
  eu: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidInventory(stockBatch) {
  if (!stockBatch || !stockBatch.id) {
    return false;
  }
  return stockBatch.unitCost >= 0 && stockBatch.onHand > 0;
}

export function computeBaseValue(stockBatch) {
  if (!isValidInventory(stockBatch)) {
    return 0;
  }
  return roundMetric(stockBatch.unitCost * stockBatch.onHand);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizeInventorys(stockBatches, options = {}) {
  const validRows = stockBatches.filter((entry) => isValidInventory(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "depleted");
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
    warnings: stockBatches.length === 0 ? ["No records provided"] : [],
  };
}
