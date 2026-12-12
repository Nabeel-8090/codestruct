const BILLING_DIVISORS = {
  monthly: 1,
  quarterly: 3,
  semiannual: 6,
  annual: 12,
};

export function roundMetric(value, decimals = 2) {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function toMonthKey(isoTimestamp) {
  if (typeof isoTimestamp !== "string" || isoTimestamp.length < 7) {
    throw new TypeError(`Invalid timestamp for month key: ${isoTimestamp}`);
  }
  return isoTimestamp.slice(0, 7);
}

export function monthDiff(startMonth, endMonth) {
  const [startYear, startMo] = startMonth.split("-").map(Number);
  const [endYear, endMo] = endMonth.split("-").map(Number);
  return (endYear - startYear) * 12 + (endMo - startMo);
}

export function addMonths(monthKey, offset) {
  const [year, month] = monthKey.split("-").map(Number);
  const totalMonths = year * 12 + (month - 1) + offset;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;
  return `${targetYear}-${String(targetMonth).padStart(2, "0")}`;
}

export function enumerateMonths(startMonth, endMonth) {
  const count = monthDiff(startMonth, endMonth);
  if (count < 0) return [];
  const months = [];
  for (let i = 0; i <= count; i += 1) {
    months.push(addMonths(startMonth, i));
  }
  return months;
}

export function isWithinPeriod(isoTimestamp, startIso, endIso) {
  if (!isoTimestamp) return false;
  const ts = Date.parse(isoTimestamp);
  const start = Date.parse(startIso);
  const end = Date.parse(endIso);
  if (Number.isNaN(ts) || Number.isNaN(start) || Number.isNaN(end)) {
    return false;
  }
  return ts >= start && ts <= end;
}

export function computeMedian(values) {
  if (!values || values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid];
  }
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computePercentageDelta(currentValue, previousValue) {
  if (previousValue === 0) {
    return currentValue === 0 ? 0 : null;
  }
  return roundMetric(((currentValue - previousValue) / Math.abs(previousValue)) * 100, 2);
}

export function comparePeriods(currentSummary, previousSummary, metricKeys) {
  const deltas = {};
  for (const key of metricKeys) {
    const currentVal = Number(currentSummary[key] ?? 0);
    const previousVal = Number(previousSummary[key] ?? 0);
    deltas[key] = {
      current: roundMetric(currentVal),
      previous: roundMetric(previousVal),
      absoluteDelta: roundMetric(currentVal - previousVal),
      percentDelta: computePercentageDelta(currentVal, previousVal),
    };
  }
  return deltas;
}

function groupUsersByCohort(users) {
  const cohorts = new Map();
  const userCohortLookup = new Map();

  for (const user of users) {
    if (!user.id || !user.signedUpAt) continue;
    const cohortMonth = toMonthKey(user.signedUpAt);
    userCohortLookup.set(user.id, cohortMonth);

    if (!cohorts.has(cohortMonth)) {
      cohorts.set(cohortMonth, new Set());
    }
    cohorts.get(cohortMonth).add(user.id);
  }

  return { cohorts, userCohortLookup };
}

function mapActiveMonthsPerUser(events, userCohortLookup) {
  const activeMonths = new Map();

  for (const event of events) {
    const cohortMonth = userCohortLookup.get(event.userId);
    if (!cohortMonth || !event.timestamp) continue;

    const eventMonth = toMonthKey(event.timestamp);
    const offset = monthDiff(cohortMonth, eventMonth);
    if (offset < 0) continue;

    if (!activeMonths.has(event.userId)) {
      activeMonths.set(event.userId, new Set());
    }
    activeMonths.get(event.userId).add(offset);
  }

  return activeMonths;
}

function buildCohortRow(cohortMonth, userIds, activeMonthsByUser, maxPeriods) {
  const cohortSize = userIds.size;
  const counts = Array(maxPeriods + 1).fill(0);
  counts[0] = cohortSize;

  for (const userId of userIds) {
    const offsets = activeMonthsByUser.get(userId);
    if (!offsets) continue;
    for (const offset of offsets) {
      if (offset >= 1 && offset <= maxPeriods) {
        counts[offset] += 1;
      }
    }
  }

  const rates = counts.map((count) =>
    cohortSize === 0 ? 0 : roundMetric((count / cohortSize) * 100, 2)
  );

  return {
    cohortMonth,
    cohortSize,
    retainedCounts: counts,
    retentionRates: rates,
  };
}

function buildWeightedRetentionCurve(rows, maxPeriods) {
  const curve = [];
  for (let period = 0; period <= maxPeriods; period += 1) {
    let totalUsers = 0;
    let totalRetained = 0;
    for (const row of rows) {
      totalUsers += row.cohortSize;
      totalRetained += row.retainedCounts[period] ?? 0;
    }
    curve.push({
      period,
      totalUsers,
      totalRetained,
      weightedRate: totalUsers === 0 ? 0 : roundMetric((totalRetained / totalUsers) * 100, 2),
    });
  }
  return curve;
}

export function buildCohortRetentionReport(users, events, options = {}) {
  const maxPeriods = Math.max(1, options.maxPeriods ?? 6);
  const { cohorts, userCohortLookup } = groupUsersByCohort(users);
  const activeMonthsByUser = mapActiveMonthsPerUser(events, userCohortLookup);

  const sortedCohortMonths = [...cohorts.keys()].sort();
  const rows = sortedCohortMonths.map((month) =>
    buildCohortRow(month, cohorts.get(month), activeMonthsByUser, maxPeriods)
  );

  return {
    maxPeriods,
    cohortCount: rows.length,
    rows,
    weightedCurve: buildWeightedRetentionCurve(rows, maxPeriods),
  };
}

function indexSortedUserEvents(events, allowedSteps) {
  const stepSet = new Set(allowedSteps);
  const byUser = new Map();

  for (const event of events) {
    if (!event.userId || !stepSet.has(event.name) || !event.timestamp) continue;
    const ts = Date.parse(event.timestamp);
    if (Number.isNaN(ts)) continue;

    if (!byUser.has(event.userId)) {
      byUser.set(event.userId, []);
    }
    byUser.get(event.userId).push({ name: event.name, ts });
  }

  for (const list of byUser.values()) {
    list.sort((a, b) => a.ts - b.ts);
  }
  return byUser;
}

function extractOrderedFunnelTimestamps(userEvents, stepOrder, maxWindowMs) {
  const matchedTimes = [];
  let cursorTime = -Infinity;

  for (const stepName of stepOrder) {
    const match = userEvents.find((ev) => ev.name === stepName && ev.ts >= cursorTime);
    if (!match) break;

    if (matchedTimes.length > 0 && maxWindowMs != null) {
      if (match.ts - matchedTimes[0] > maxWindowMs) {
        break;
      }
    }

    matchedTimes.push(match.ts);
    cursorTime = match.ts;
  }

  return matchedTimes;
}

function summarizeFunnelStages(stepOrder, userStepTimestamps) {
  const stageCounts = Array(stepOrder.length).fill(0);
  const stageTransitionDurations = stepOrder.map(() => []);

  for (const timestamps of userStepTimestamps) {
    for (let idx = 0; idx < timestamps.length; idx += 1) {
      stageCounts[idx] += 1;
      if (idx > 0) {
        stageTransitionDurations[idx].push((timestamps[idx] - timestamps[idx - 1]) / 1000);
      }
    }
  }

  const entryCount = stageCounts[0] ?? 0;
  return stepOrder.map((step, index) => {
    const count = stageCounts[index];
    const prevCount = index === 0 ? count : stageCounts[index - 1];
    const stepConversion = prevCount === 0 ? 0 : roundMetric((count / prevCount) * 100, 2);
    const overallConversion = entryCount === 0 ? 0 : roundMetric((count / entryCount) * 100, 2);
    const dropOffCount = index === 0 ? 0 : Math.max(0, prevCount - count);

    return {
      step,
      users: count,
      dropOffCount,
      dropOffRate: index === 0 ? 0 : roundMetric(100 - stepConversion, 2),
      stepConversionRate: stepConversion,
      overallConversionRate: overallConversion,
      medianSecondsFromPrevious: roundMetric(computeMedian(stageTransitionDurations[index]), 2),
    };
  });
}

export function buildFunnelReport(users, events, stepOrder, options = {}) {
  if (!Array.isArray(stepOrder) || stepOrder.length === 0) {
    throw new Error("Funnel requires at least one step.");
  }

  const maxWindowMs = options.conversionWindowHours
    ? options.conversionWindowHours * 3600 * 1000
    : null;
  const userLookup = new Map(users.map((user) => [user.id, user]));
  const byUser = indexSortedUserEvents(events, stepOrder);

  const allPaths = [];
  const segmentedPaths = new Map();
  const segmentField = options.segmentBy ?? null;

  for (const [userId, userEvents] of byUser.entries()) {
    const timestamps = extractOrderedFunnelTimestamps(userEvents, stepOrder, maxWindowMs);
    if (timestamps.length === 0) continue;

    allPaths.push(timestamps);

    if (segmentField) {
      const user = userLookup.get(userId);
      const segValue = user?.[segmentField] ?? "unknown";
      if (!segmentedPaths.has(segValue)) {
        segmentedPaths.set(segValue, []);
      }
      segmentedPaths.get(segValue).push(timestamps);
    }
  }

  const stages = summarizeFunnelStages(stepOrder, allPaths);
  const firstUsers = stages[0]?.users ?? 0;
  const finalUsers = stages[stages.length - 1]?.users ?? 0;

  const segments = {};
  for (const [segValue, paths] of segmentedPaths.entries()) {
    const segStages = summarizeFunnelStages(stepOrder, paths);
    const segEntry = segStages[0]?.users ?? 0;
    const segFinal = segStages[segStages.length - 1]?.users ?? 0;
    segments[segValue] = {
      overallConversionRate: segEntry === 0 ? 0 : roundMetric((segFinal / segEntry) * 100, 2),
      stages: segStages,
    };
  }

  return {
    stepOrder,
    enteredUsers: firstUsers,
    convertedUsers: finalUsers,
    overallConversionRate: firstUsers === 0 ? 0 : roundMetric((finalUsers / firstUsers) * 100, 2),
    stages,
    segments,
  };
}

export function normalizeSubscriptionMrr(subscription) {
  const interval = subscription.billingInterval ?? "monthly";
  const divisor = BILLING_DIVISORS[interval] ?? 1;
  const baseAmount = Number(subscription.amount ?? 0);
  const seats = Math.max(1, Number(subscription.seats ?? 1));
  const unitPrice = subscription.perSeat ? baseAmount * seats : baseAmount;
  const discountFactor = 1 - Math.max(0, Math.min(1, Number(subscription.discountRate ?? 0)));
  return roundMetric((unitPrice * discountFactor) / divisor, 2);
}

function getSubscriptionMrrInMonth(subscription, monthKey) {
  const startMonth = toMonthKey(subscription.startedAt);
  if (monthKey < startMonth) return 0;

  if (subscription.endedAt) {
    const endMonth = toMonthKey(subscription.endedAt);
    if (monthKey >= endMonth) return 0;
  }

  if (Array.isArray(subscription.mrrHistory)) {
    const override = subscription.mrrHistory.find((entry) => entry.month === monthKey);
    if (override) return roundMetric(override.mrr, 2);
  }

  return normalizeSubscriptionMrr(subscription);
}

function classifyMrrMovement(previousMrr, currentMrr) {
  if (previousMrr === 0 && currentMrr > 0) {
    return { type: "new", amount: currentMrr };
  }
  if (previousMrr > 0 && currentMrr === 0) {
    return { type: "churn", amount: previousMrr };
  }
  if (currentMrr > previousMrr) {
    return { type: "expansion", amount: roundMetric(currentMrr - previousMrr) };
  }
  if (currentMrr < previousMrr) {
    return { type: "contraction", amount: roundMetric(previousMrr - currentMrr) };
  }
  return { type: "retained", amount: currentMrr };
}

function computeCollectedRevenueForMonth(invoices, monthKey) {
  let billed = 0;
  let collected = 0;
  let refunded = 0;

  for (const invoice of invoices) {
    if (!invoice.issuedAt || toMonthKey(invoice.issuedAt) !== monthKey) continue;
    const total = Number(invoice.amount ?? 0);
    billed += total;
    if (invoice.status === "paid") {
      collected += total;
    } else if (invoice.status === "refunded") {
      refunded += total;
    }
  }

  return {
    billedRevenue: roundMetric(billed),
    collectedRevenue: roundMetric(collected),
    refundedRevenue: roundMetric(refunded),
  };
}

function summarizeMonthRevenue(subscriptions, invoices, monthKey) {
  const previousMonth = addMonths(monthKey, -1);
  const buckets = {
    startingMrr: 0,
    endingMrr: 0,
    newMrr: 0,
    expansionMrr: 0,
    contractionMrr: 0,
    churnedMrr: 0,
    activeSubscriptions: 0,
    churnedAccounts: 0,
    startingAccounts: 0,
  };

  for (const sub of subscriptions) {
    const prevMrr = getSubscriptionMrrInMonth(sub, previousMonth);
    const currMrr = getSubscriptionMrrInMonth(sub, monthKey);

    buckets.startingMrr += prevMrr;
    buckets.endingMrr += currMrr;
    if (prevMrr > 0) buckets.startingAccounts += 1;
    if (currMrr > 0) buckets.activeSubscriptions += 1;

    const movement = classifyMrrMovement(prevMrr, currMrr);
    if (movement.type === "new") buckets.newMrr += movement.amount;
    else if (movement.type === "expansion") buckets.expansionMrr += movement.amount;
    else if (movement.type === "contraction") buckets.contractionMrr += movement.amount;
    else if (movement.type === "churn") {
      buckets.churnedMrr += movement.amount;
      buckets.churnedAccounts += 1;
    }
  }

  const grossChurnRate = buckets.startingMrr === 0
    ? 0
    : roundMetric(((buckets.churnedMrr + buckets.contractionMrr) / buckets.startingMrr) * 100, 2);
  const logoChurnRate = buckets.startingAccounts === 0
    ? 0
    : roundMetric((buckets.churnedAccounts / buckets.startingAccounts) * 100, 2);
  const netRetentionBase = buckets.startingMrr + buckets.expansionMrr - buckets.contractionMrr - buckets.churnedMrr;
  const netDollarRetention = buckets.startingMrr === 0
    ? 100
    : roundMetric((netRetentionBase / buckets.startingMrr) * 100, 2);
  const arpu = buckets.activeSubscriptions === 0
    ? 0
    : roundMetric(buckets.endingMrr / buckets.activeSubscriptions, 2);

  const invoiceTotals = computeCollectedRevenueForMonth(invoices, monthKey);

  return {
    month: monthKey,
    startingMrr: roundMetric(buckets.startingMrr),
    endingMrr: roundMetric(buckets.endingMrr),
    netNewMrr: roundMetric(buckets.endingMrr - buckets.startingMrr),
    newMrr: roundMetric(buckets.newMrr),
    expansionMrr: roundMetric(buckets.expansionMrr),
    contractionMrr: roundMetric(buckets.contractionMrr),
    churnedMrr: roundMetric(buckets.churnedMrr),
    arr: roundMetric(buckets.endingMrr * 12),
    arpu,
    activeSubscriptions: buckets.activeSubscriptions,
    grossMrrChurnRate: grossChurnRate,
    logoChurnRate,
    netDollarRetention,
    ...invoiceTotals,
  };
}

export function buildRevenueReport(subscriptions, invoices, startMonth, endMonth) {
  const months = enumerateMonths(startMonth, endMonth);
  const monthlySeries = months.map((month) => summarizeMonthRevenue(subscriptions, invoices, month));

  const latest = monthlySeries[monthlySeries.length - 1] ?? null;
  const totalCollected = roundMetric(monthlySeries.reduce((sum, m) => sum + m.collectedRevenue, 0));
  const totalChurnedMrr = roundMetric(monthlySeries.reduce((sum, m) => sum + m.churnedMrr, 0));

  return {
    months: monthlySeries,
    latestMonth: latest,
    totals: {
      collectedRevenue: totalCollected,
      churnedMrr: totalChurnedMrr,
      endingMrr: latest?.endingMrr ?? 0,
      endingArr: latest?.arr ?? 0,
    },
  };
}

function buildPeriodSnapshot(data, periodRange, config) {
  const usersInPeriod = data.users.filter((u) =>
    isWithinPeriod(u.signedUpAt, periodRange.start, periodRange.end)
  );
  const eventsInPeriod = data.events.filter((e) =>
    isWithinPeriod(e.timestamp, periodRange.start, periodRange.end)
  );

  const startMonth = toMonthKey(periodRange.start);
  const endMonth = toMonthKey(periodRange.end);

  const cohortReport = buildCohortRetentionReport(usersInPeriod, eventsInPeriod, {
    maxPeriods: config.maxRetentionPeriods ?? 6,
  });
  const funnelReport = buildFunnelReport(usersInPeriod, eventsInPeriod, config.funnelSteps, {
    conversionWindowHours: config.conversionWindowHours,
    segmentBy: config.segmentBy,
  });
  const revenueReport = buildRevenueReport(data.subscriptions, data.invoices, startMonth, endMonth);

  const monthOneRetention = cohortReport.weightedCurve[1]?.weightedRate ?? 0;

  return {
    period: periodRange,
    cohortRetention: cohortReport,
    funnel: funnelReport,
    revenue: revenueReport,
    kpis: {
      newSignups: usersInPeriod.length,
      monthOneRetentionRate: monthOneRetention,
      funnelConversionRate: funnelReport.overallConversionRate,
      endingMrr: revenueReport.totals.endingMrr,
      collectedRevenue: revenueReport.totals.collectedRevenue,
      logoChurnRate: revenueReport.latestMonth?.logoChurnRate ?? 0,
      netDollarRetention: revenueReport.latestMonth?.netDollarRetention ?? 100,
    },
  };
}

export class AnalyticsReportAggregator {
  constructor(config) {
    if (!config || !Array.isArray(config.funnelSteps) || config.funnelSteps.length === 0) {
      throw new Error("Analytics configuration must specify funnelSteps.");
    }
    this.config = config;
  }

  generate(dataset, currentPeriod, previousPeriod = null) {
    const current = buildPeriodSnapshot(dataset, currentPeriod, this.config);
    if (!previousPeriod) {
      return { current, previous: null, periodComparison: null };
    }

    const previous = buildPeriodSnapshot(dataset, previousPeriod, this.config);
    const comparisonKeys = [
      "newSignups",
      "monthOneRetentionRate",
      "funnelConversionRate",
      "endingMrr",
      "collectedRevenue",
      "logoChurnRate",
      "netDollarRetention",
    ];

    return {
      current,
      previous,
      periodComparison: comparePeriods(current.kpis, previous.kpis, comparisonKeys),
    };
  }
}
