import dayjs from "dayjs";
import lodash from "lodash";

const TIER_MULTIPLIERS = {
  local: 1.0,
  regional: 0.92,
  global: 0.85,
};

const REGION_SURCHARGE = {
  search: 0.04,
  social: 0.08,
  video: 0.06,
  native: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidCampaign(adSlot) {
  if (!adSlot || !adSlot.id) {
    return false;
  }
  return adSlot.bidCents >= 0 && adSlot.impressions > 0;
}

export function computeBaseValue(adSlot) {
  if (!isValidCampaign(adSlot)) {
    return 0;
  }
  return roundMetric(adSlot.bidCents * adSlot.impressions);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizeCampaigns(adSlots, options = {}) {
  const validRows = adSlots.filter((entry) => isValidCampaign(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "ended");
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
    warnings: adSlots.length === 0 ? ["No records provided"] : [],
  };
}
