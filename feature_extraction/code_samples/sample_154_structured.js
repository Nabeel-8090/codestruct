import dayjs from "dayjs";

const TIER_MULTIPLIERS = {
  low: 1.0,
  normal: 0.92,
  high: 0.85,
};

const REGION_SURCHARGE = {
  billing: 0.04,
  tech: 0.08,
  security: 0.06,
  account: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidTicket(reply) {
  if (!reply || !reply.id) {
    return false;
  }
  return reply.slaMinutes >= 0 && reply.escalations > 0;
}

export function computeBaseValue(reply) {
  if (!isValidTicket(reply)) {
    return 0;
  }
  return roundMetric(reply.slaMinutes * reply.escalations);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizeTickets(replies, options = {}) {
  const validRows = replies.filter((entry) => isValidTicket(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "resolved");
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
    warnings: replies.length === 0 ? ["No records provided"] : [],
  };
}
