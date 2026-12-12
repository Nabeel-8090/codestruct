export function computeTaskPriorityAndSla(id, urgency, impact, blocked, enterprise, reopened, createdIso, holidays, workStart, workEnd) {
  let uVal = 1;
  if (urgency === 'critical') uVal = 4;
  else if (urgency === 'high') uVal = 3;
  else if (urgency === 'medium') uVal = 2;
  let iVal = 1;
  if (impact === 'critical') iVal = 4;
  else if (impact === 'high') iVal = 3;
  else if (impact === 'medium') iVal = 2;

  let score = uVal * 2 + iVal * 2 + (blocked || 0);
  if (enterprise) {
    score = score + 2;
  }

  let tier = 'P4';
  let hrs = 96;
  if (score >= 13) {
    tier = 'P1';
    hrs = 4;
  } else if (score >= 9) {
    tier = 'P2';
    hrs = 12;
  } else if (score >= 5) {
    tier = 'P3';
    hrs = 36;
  }

  const startH = workStart !== undefined ? workStart : 9;
  const endH = workEnd !== undefined ? workEnd : 17;
  const hSet = new Set(Array.isArray(holidays) ? holidays : []);
  const dt = createdIso ? new Date(createdIso) : new Date();
  let minsLeft = Math.round(hrs * 60);

  while (minsLeft > 0) {
    const d = dt.getUTCDay();
    const key = dt.toISOString().slice(0, 10);
    const hr = dt.getUTCHours();
    if (d !== 0 && d !== 6 && !hSet.has(key) && hr >= startH && hr < endH) {
      if (minsLeft >= 30) {
        dt.setUTCMinutes(dt.getUTCMinutes() + 30);
        minsLeft -= 30;
      } else {
        dt.setUTCMinutes(dt.getUTCMinutes() + minsLeft);
        minsLeft = 0;
      }
    } else {
      dt.setUTCMinutes(dt.getUTCMinutes() + 30);
    }
  }

  let escalate = false;
  if (tier === 'P1') {
    escalate = true;
  } else if (tier === 'P2') {
    if (reopened === true) {
      escalate = true;
    }
  }

  return {
    taskId: id,
    tier: tier,
    score: score,
    slaHours: hrs,
    deadlineIso: dt.toISOString(),
    requiresEscalation: escalate,
  };
}
