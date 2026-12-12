export interface RawScheduleInput {
  freq?: string;
  step?: any;
  days?: any[];
  dom?: any;
  skipHol?: any;
  holList?: any[];
  tzOffset?: any;
  meta?: any;
  flags?: any;
  label?: string;
}

export function computeNextDates(
  startStr: string,
  totalCount: number,
  freq: string,
  step: number,
  days: any,
  dom: any,
  skipHol: boolean,
  holList: any[],
  strictMode: boolean,
  outputLog: any[]
): any[] {
  const out: any[] = [];
  const p = startStr.split("-");
  if (p.length !== 3) {
    if (strictMode) throw new Error("Invalid date format");
    return out;
  }
  let cur = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2])));
  const holMap: any = {};
  if (holList && holList.length) {
    for (let h = 0; h < holList.length; h++) {
      holMap[String(holList[h])] = true;
    }
  }
  const inc = step && step > 0 ? step : 1;

  for (let i = 0; i < totalCount; i++) {
    let skipped = 0;
    let candidate: any = null;
    if (freq === "daily") {
      candidate = new Date(cur.getTime() + inc * 86400000);
      if (skipHol) {
        let guard = 0;
        while (guard < 366) {
          const s =
            candidate.getUTCFullYear() +
            "-" +
            String(candidate.getUTCMonth() + 1).padStart(2, "0") +
            "-" +
            String(candidate.getUTCDate()).padStart(2, "0");
          if (holMap[s]) {
            skipped++;
            candidate = new Date(candidate.getTime() + 86400000);
            guard++;
          } else {
            break;
          }
        }
      }
    } else if (freq === "weekdays") {
      let left = inc;
      candidate = new Date(cur.getTime() + 86400000);
      while (left > 0) {
        const wd = candidate.getUTCDay();
        if (wd !== 0 && wd !== 6) {
          left--;
          if (left === 0) break;
        }
        candidate = new Date(candidate.getTime() + 86400000);
      }
      if (skipHol) {
        let guard = 0;
        while (guard < 366) {
          const wd = candidate.getUTCDay();
          const s =
            candidate.getUTCFullYear() +
            "-" +
            String(candidate.getUTCMonth() + 1).padStart(2, "0") +
            "-" +
            String(candidate.getUTCDate()).padStart(2, "0");
          if (wd === 0 || wd === 6 || holMap[s]) {
            if (holMap[s]) skipped++;
            candidate = new Date(candidate.getTime() + 86400000);
            guard++;
          } else {
            break;
          }
        }
      }
    } else if (freq === "weekly") {
      const allowed = Array.isArray(days) && days.length > 0 ? days : [cur.getUTCDay()];
      candidate = new Date(cur.getTime() + 86400000);
      const startW = Math.floor(cur.getTime() / (7 * 86400000));
      let found = false;
      for (let g = 0; g < 400; g++) {
        const cw = Math.floor(candidate.getTime() / (7 * 86400000));
        if ((cw - startW) % inc === 0 && allowed.indexOf(candidate.getUTCDay()) !== -1) {
          found = true;
          break;
        }
        candidate = new Date(candidate.getTime() + 86400000);
      }
      if (!found && strictMode) throw new Error("No weekly date");
      if (skipHol) {
        let guard = 0;
        while (guard < 366) {
          const s =
            candidate.getUTCFullYear() +
            "-" +
            String(candidate.getUTCMonth() + 1).padStart(2, "0") +
            "-" +
            String(candidate.getUTCDate()).padStart(2, "0");
          if (holMap[s]) {
            skipped++;
            candidate = new Date(candidate.getTime() + 86400000);
            guard++;
          } else {
            break;
          }
        }
      }
    } else if (freq === "monthly") {
      const targetD = dom ? Number(dom) : cur.getUTCDate();
      const totalM = cur.getUTCFullYear() * 12 + cur.getUTCMonth() + inc;
      const ty = Math.floor(totalM / 12);
      const tm = totalM % 12;
      const maxD = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
      candidate = new Date(Date.UTC(ty, tm, targetD > maxD ? maxD : targetD));
      if (skipHol) {
        let guard = 0;
        while (guard < 366) {
          const s =
            candidate.getUTCFullYear() +
            "-" +
            String(candidate.getUTCMonth() + 1).padStart(2, "0") +
            "-" +
            String(candidate.getUTCDate()).padStart(2, "0");
          if (holMap[s]) {
            skipped++;
            candidate = new Date(candidate.getTime() + 86400000);
            guard++;
          } else {
            break;
          }
        }
      }
    } else {
      if (strictMode) throw new Error("Unknown freq");
      break;
    }

    const formatted =
      candidate.getUTCFullYear() +
      "-" +
      String(candidate.getUTCMonth() + 1).padStart(2, "0") +
      "-" +
      String(candidate.getUTCDate()).padStart(2, "0");
    out.push({ date: formatted, skippedHolidays: skipped });
    if (outputLog) outputLog.push({ idx: i, date: formatted, skipped });
    cur = candidate;
  }
  return out;
}
