export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "weekdays";

export interface RecurrenceRule {
  readonly frequency: RecurrenceFrequency;
  readonly interval: number;
  readonly daysOfWeek?: readonly number[];
  readonly dayOfMonth?: number;
  readonly skipHolidays?: boolean;
}

export interface ScheduleWindow {
  readonly startDate: string;
  readonly count: number;
  readonly holidays?: ReadonlySet<string>;
}

export interface OccurrenceResult {
  readonly date: string;
  readonly skippedHolidays: number;
}

const MS_PER_DAY = 86_400_000;

export function parseIsoDate(isoDate: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    throw new Error(`Invalid ISO date: ${isoDate}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`Calendar date out of range: ${isoDate}`);
  }
  return date;
}

export function formatIsoDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

function daysInUtcMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function isWeekend(date: Date): boolean {
  const day = date.getUTCDay();
  return day === 0 || day === 6;
}

function isBlockedDate(
  date: Date,
  rule: RecurrenceRule,
  holidays: ReadonlySet<string>
): boolean {
  if (rule.frequency === "weekdays" && isWeekend(date)) {
    return true;
  }
  if (rule.skipHolidays && holidays.has(formatIsoDate(date))) {
    return true;
  }
  return false;
}

function stepDaily(current: Date, interval: number): Date {
  return addDays(current, interval);
}

function stepWeekdays(current: Date, interval: number): Date {
  let candidate = addDays(current, 1);
  let remaining = Math.max(1, interval);
  while (remaining > 0) {
    if (!isWeekend(candidate)) {
      remaining -= 1;
      if (remaining === 0) {
        return candidate;
      }
    }
    candidate = addDays(candidate, 1);
  }
  return candidate;
}

function stepWeekly(
  current: Date,
  interval: number,
  allowedDays: readonly number[]
): Date {
  const daySet = new Set(allowedDays.length > 0 ? allowedDays : [current.getUTCDay()]);
  let candidate = addDays(current, 1);
  const startWeek = Math.floor(current.getTime() / (7 * MS_PER_DAY));
  for (let guard = 0; guard < 400; guard += 1) {
    const candidateWeek = Math.floor(candidate.getTime() / (7 * MS_PER_DAY));
    const weekDelta = candidateWeek - startWeek;
    if (weekDelta % interval === 0 && daySet.has(candidate.getUTCDay())) {
      return candidate;
    }
    candidate = addDays(candidate, 1);
  }
  throw new Error("Unable to resolve next weekly occurrence");
}

function stepMonthly(
  current: Date,
  interval: number,
  targetDay?: number
): Date {
  const desiredDay = targetDay ?? current.getUTCDate();
  const totalMonths = current.getUTCFullYear() * 12 + current.getUTCMonth() + interval;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;
  const clampedDay = Math.min(desiredDay, daysInUtcMonth(targetYear, targetMonth));
  return new Date(Date.UTC(targetYear, targetMonth, clampedDay));
}

function advanceOnce(current: Date, rule: RecurrenceRule): Date {
  const interval = Math.max(1, rule.interval);
  switch (rule.frequency) {
    case "daily":
      return stepDaily(current, interval);
    case "weekdays":
      return stepWeekdays(current, interval);
    case "weekly":
      return stepWeekly(current, interval, rule.daysOfWeek ?? []);
    case "monthly":
      return stepMonthly(current, interval, rule.dayOfMonth);
  }
}

export function findNextOccurrence(
  fromIsoDate: string,
  rule: RecurrenceRule,
  holidays: ReadonlySet<string> = new Set()
): OccurrenceResult {
  let candidate = advanceOnce(parseIsoDate(fromIsoDate), rule);
  let skippedHolidays = 0;
  for (let attempts = 0; attempts < 366; attempts += 1) {
    if (!isBlockedDate(candidate, rule, holidays)) {
      return { date: formatIsoDate(candidate), skippedHolidays };
    }
    if (rule.skipHolidays && holidays.has(formatIsoDate(candidate))) {
      skippedHolidays += 1;
    }
    candidate = addDays(candidate, 1);
  }
  throw new Error("Exceeded maximum holiday skip window");
}

export function generateSchedule(
  rule: RecurrenceRule,
  window: ScheduleWindow
): OccurrenceResult[] {
  const holidays = window.holidays ?? new Set<string>();
  const results: OccurrenceResult[] = [];
  let cursor = window.startDate;
  for (let i = 0; i < window.count; i += 1) {
    const next = findNextOccurrence(cursor, rule, holidays);
    results.push(next);
    cursor = next.date;
  }
  return results;
}
