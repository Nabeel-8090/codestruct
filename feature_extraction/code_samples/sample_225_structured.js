import lodash from "lodash";
import dayjs from "dayjs";

const TIER_MULTIPLIERS = {
  core: 1.0,
  urgent: 0.92,
  blocker: 0.85,
};

const REGION_SURCHARGE = {
  web: 0.04,
  api: 0.08,
  mobile: 0.06,
  infra: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidSprint(ticket) {
  if (!ticket || !ticket.id) {
    return false;
  }
  return ticket.storyPoints >= 0 && ticket.estimateHours > 0;
}

export function computeBaseValue(ticket) {
  if (!isValidSprint(ticket)) {
    return 0;
  }
  return roundMetric(ticket.storyPoints * ticket.estimateHours);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizeSprints(tickets, options = {}) {
  const validRows = tickets.filter((entry) => isValidSprint(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "done");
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
    warnings: tickets.length === 0 ? ["No records provided"] : [],
  };
}
