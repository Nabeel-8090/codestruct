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
