function parseClockMinutes(clockStr) {
  const [hoursStr, minutesStr] = String(clockStr).split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new RangeError(`Invalid time string: ${clockStr}`);
  }
  return hours * 60 + minutes;
}

function formatClockMinutes(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function mergeIntervals(intervals) {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a.start - b.start);
  const merged = [{ ...sorted[0] }];

  for (let i = 1; i < sorted.length; i += 1) {
    const current = sorted[i];
    const last = merged[merged.length - 1];
    if (current.start <= last.end) {
      last.end = Math.max(last.end, current.end);
    } else {
      merged.push({ ...current });
    }
  }
  return merged;
}

function subtractIntervals(windowInterval, blockedIntervals) {
  const merged = mergeIntervals(blockedIntervals);
  const free = [];
  let cursor = windowInterval.start;

  for (const block of merged) {
    if (block.end <= cursor) continue;
    if (block.start >= windowInterval.end) break;
    if (block.start > cursor) {
      free.push({ start: cursor, end: Math.min(block.start, windowInterval.end) });
    }
    cursor = Math.max(cursor, block.end);
  }

  if (cursor < windowInterval.end) {
    free.push({ start: cursor, end: windowInterval.end });
  }
  return free;
}

function buildBlockedForPractitioner(practitionerId, targetDate, bookings, timeOffs, bufferMinutes) {
  const blocked = [];

  for (const booking of bookings) {
    if (booking.practitionerId !== practitionerId || booking.date !== targetDate || booking.status === 'cancelled') {
      continue;
    }
    const start = parseClockMinutes(booking.startTime) - bufferMinutes;
    const end = parseClockMinutes(booking.endTime) + bufferMinutes;
    blocked.push({ start: Math.max(0, start), end: Math.min(24 * 60, end) });
  }

  for (const leave of timeOffs) {
    if (leave.practitionerId !== practitionerId || leave.date !== targetDate) {
      continue;
    }
    blocked.push({
      start: parseClockMinutes(leave.startTime),
      end: parseClockMinutes(leave.endTime),
    });
  }

  return blocked;
}

function sliceIntervalIntoSlots(interval, practitioner, durationMinutes, stepMinutes) {
  const slots = [];
  for (let start = interval.start; start + durationMinutes <= interval.end; start += stepMinutes) {
    slots.push({
      practitionerId: practitioner.id,
      practitionerName: practitioner.name,
      specialty: practitioner.specialty,
      startMinutes: start,
      endMinutes: start + durationMinutes,
      startTime: formatClockMinutes(start),
      endTime: formatClockMinutes(start + durationMinutes),
    });
  }
  return slots;
}

function matchesTimeWindow(startMinutes, windowPreference) {
  if (!windowPreference || windowPreference === 'any') return true;
  if (windowPreference === 'morning') return startMinutes < 12 * 60;
  if (windowPreference === 'afternoon') return startMinutes >= 12 * 60 && startMinutes < 17 * 60;
  if (windowPreference === 'evening') return startMinutes >= 17 * 60;
  return true;
}

export function findClinicAppointmentSlots(scheduleData, query) {
  const { practitioners = [], shifts = [], bookings = [], timeOffs = [] } = scheduleData;
  const {
    date,
    specialty,
    durationMinutes = 30,
    bufferMinutes = 10,
    stepMinutes = 15,
    preferredPractitionerId = null,
    timeOfDay = 'any',
    limit = 25,
  } = query;

  const eligiblePractitioners = practitioners.filter((doc) => {
    if (doc.active === false) return false;
    if (specialty && doc.specialty !== specialty) return false;
    if (preferredPractitionerId && doc.id !== preferredPractitionerId) return false;
    return true;
  });

  const candidates = [];

  for (const practitioner of eligiblePractitioners) {
    const dayShifts = shifts.filter((s) => s.practitionerId === practitioner.id && s.date === date);
    if (dayShifts.length === 0) continue;

    const blocked = buildBlockedForPractitioner(practitioner.id, date, bookings, timeOffs, bufferMinutes);

    for (const shift of dayShifts) {
      const shiftWindow = {
        start: parseClockMinutes(shift.startTime),
        end: parseClockMinutes(shift.endTime),
      };
      const freeWindows = subtractIntervals(shiftWindow, blocked);

      for (const freeWindow of freeWindows) {
        const rawSlots = sliceIntervalIntoSlots(freeWindow, practitioner, durationMinutes, stepMinutes);
        for (const slot of rawSlots) {
          if (matchesTimeWindow(slot.startMinutes, timeOfDay)) {
            candidates.push(slot);
          }
        }
      }
    }
  }

  candidates.sort((a, b) => a.startMinutes - b.startMinutes || a.practitionerName.localeCompare(b.practitionerName));
  return candidates.slice(0, limit).map(({ startMinutes, endMinutes, ...publicSlot }) => publicSlot);
}
