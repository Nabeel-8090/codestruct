const LEVEL_WEIGHT = { low: 1, medium: 2, high: 3, critical: 4 };

const SLA_HOURS_BY_TIER = { P1: 4, P2: 12, P3: 36, P4: 96 };

function resolvePriorityTier(score, isEnterprise) {
  const adjusted = isEnterprise ? score + 2 : score;
  if (adjusted >= 13) return { tier: 'P1', adjustedScore: adjusted };
  if (adjusted >= 9) return { tier: 'P2', adjustedScore: adjusted };
  if (adjusted >= 5) return { tier: 'P3', adjustedScore: adjusted };
  return { tier: 'P4', adjustedScore: adjusted };
}

function formatDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function isBusinessHour(date, startHour, endHour, holidaySet) {
  const day = date.getUTCDay();
  if (day === 0 || day === 6) return false;
  if (holidaySet.has(formatDateKey(date))) return false;
  const hour = date.getUTCHours();
  return hour >= startHour && hour < endHour;
}

function addBusinessHours(startDate, hoursToAdd, config) {
  const { startHour = 9, endHour = 17, holidays = [] } = config;
  const holidaySet = new Set(holidays);
  const cursor = new Date(startDate.getTime());
  let remainingMinutes = Math.round(hoursToAdd * 60);

  while (remainingMinutes > 0) {
    if (isBusinessHour(cursor, startHour, endHour, holidaySet)) {
      const step = Math.min(30, remainingMinutes);
      cursor.setUTCMinutes(cursor.getUTCMinutes() + step);
      remainingMinutes -= step;
    } else {
      cursor.setUTCMinutes(cursor.getUTCMinutes() + 30);
    }
  }
  return cursor;
}

export function calculateTaskSla(task, calendarConfig = {}) {
  const urgencyWeight = LEVEL_WEIGHT[task.urgency] ?? 1;
  const impactWeight = LEVEL_WEIGHT[task.impact] ?? 1;
  const rawScore = urgencyWeight * 2 + impactWeight * 2 + (task.blockedCount || 0);

  const { tier, adjustedScore } = resolvePriorityTier(rawScore, Boolean(task.isEnterprise));
  const slaHours = SLA_HOURS_BY_TIER[tier];
  const createdAt = task.createdAt ? new Date(task.createdAt) : new Date();
  const deadline = addBusinessHours(createdAt, slaHours, calendarConfig);
  const requiresEscalation = tier === 'P1' || (tier === 'P2' && Boolean(task.reopened));

  return {
    taskId: task.id,
    tier,
    score: adjustedScore,
    slaHours,
    deadlineIso: deadline.toISOString(),
    requiresEscalation,
  };
}
