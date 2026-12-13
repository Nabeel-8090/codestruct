const TIER_MULTIPLIERS = {
  standard: 1.0,
  plus: 0.92,
  enterprise: 0.85,
};

const REGION_SURCHARGE = {
  us: 0.04,
  eu: 0.08,
  uk: 0.06,
  apac: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidOrder(lineItem) {
  if (!lineItem || !lineItem.id) {
    return false;
  }
  return lineItem.unitPrice >= 0 && lineItem.quantity > 0;
}

export function computeBaseValue(lineItem) {
  if (!isValidOrder(lineItem)) {
    return 0;
  }
  return roundMetric(lineItem.unitPrice * lineItem.quantity);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveOrders(lineItems) {
  return lineItems.filter((entry) => entry.active && entry.status !== "delivered");
}

export function collectOrderWarnings(lineItems) {
  const warnings = [];
  for (const entry of lineItems) {
    if (!isValidOrder(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.quantity > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(lineItem) {
  const base = computeBaseValue(lineItem);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(lineItem.tier);
  const surcharge = discounted * resolveRegionRate(lineItem.region);
  return roundMetric(discounted + surcharge);
}

export function summarizeOrders(lineItems, options = {}) {
  const validRows = lineItems.filter((entry) => isValidOrder(entry));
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
    warnings: lineItems.length === 0 ? ["No records provided"] : [],
  };
}
