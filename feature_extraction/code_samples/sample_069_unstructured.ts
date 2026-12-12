export interface UniversalBookingBlob {
  id?: any;
  resId?: any;
  custId?: any;
  size?: any;
  prio?: any;
  start?: any;
  end?: any;
  mode?: any;
  ts?: any;
  cap?: any;
  bufBefore?: any;
  bufAfter?: any;
  openHr?: any;
  closeHr?: any;
  maxWait?: any;
  dayStart?: any;
  slotLen?: any;
  notes?: any;
  tags?: any;
}

export class BookingEngine {
  private resMap: any = {};
  private allItems: any[] = [];
  private indexById: any = {};

  public handle(
    cmd: string,
    payload: UniversalBookingBlob,
    strictCheck: boolean,
    allowAutoShift: boolean,
    allowWaitlist: boolean,
    auditLog: any[],
    maxDaysScan: number,
    stepMinutes: number
  ): any {
    const step = stepMinutes > 0 ? stepMinutes * 60000 : 900000;
    const scanWindow = maxDaysScan > 0 ? maxDaysScan * 86400000 : 7 * 86400000;

    if (cmd === "register") {
      if (!payload || !payload.resId) {
        if (strictCheck) throw new Error("Missing resource id");
        return { ok: false };
      }
      this.resMap[payload.resId] = {
        capacity: payload.cap > 0 ? payload.cap : 1,
        before: payload.bufBefore || 0,
        after: payload.bufAfter || 0,
        openHr: payload.openHr !== undefined ? payload.openHr : 9,
        closeHr: payload.closeHr !== undefined ? payload.closeHr : 17,
        maxWait: payload.maxWait !== undefined ? payload.maxWait : 10,
      };
      if (auditLog) auditLog.push({ cmd, resId: payload.resId, ok: true });
      return { ok: true };
    }

    if (cmd === "book") {
      const pol = this.resMap[payload.resId];
      if (!pol) {
        if (strictCheck) throw new Error("Missing resource policy");
        return { accepted: false, status: "rejected" };
      }
      if (!payload.start || !payload.end || payload.end <= payload.start) {
        if (strictCheck) throw new Error("Invalid time interval");
        return { accepted: false, status: "rejected" };
      }
      const pSize = payload.size > 0 ? payload.size : 1;
      if (pSize > pol.capacity) {
        return { accepted: false, status: "rejected", reason: "Over capacity" };
      }

      const sd = new Date(payload.start);
      const ed = new Date(payload.end);
      if (
        sd.getUTCFullYear() !== ed.getUTCFullYear() ||
        sd.getUTCMonth() !== ed.getUTCMonth() ||
        sd.getUTCDate() !== ed.getUTCDate()
      ) {
        return { accepted: false, status: "rejected", reason: "Spans multiple days" };
      }
      const midNight = Date.UTC(sd.getUTCFullYear(), sd.getUTCMonth(), sd.getUTCDate());
      if (
        payload.start < midNight + pol.openHr * 3600000 ||
        payload.end > midNight + pol.closeHr * 3600000
      ) {
        return { accepted: false, status: "rejected", reason: "Outside hours" };
      }

      const bStart = payload.start - pol.before;
      const bEnd = payload.end + pol.after;
      const conflicts: any[] = [];
      const pts: number[] = [bStart, bEnd];
      for (let i = 0; i < this.allItems.length; i++) {
        const b = this.allItems[i];
        if (b.resId === payload.resId && b.status === "confirmed") {
          const ebStart = b.start - pol.before;
          const ebEnd = b.end + pol.after;
          if (ebStart < bEnd && bStart < ebEnd) {
            conflicts.push(b);
            pts.push(ebStart > bStart ? ebStart : bStart);
            pts.push(ebEnd < bEnd ? ebEnd : bEnd);
          }
        }
      }
      pts.sort((a, b) => a - b);
      let peak = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const mid = (pts[i] + pts[i + 1]) / 2;
        let used = 0;
        for (let j = 0; j < conflicts.length; j++) {
          const c = conflicts[j];
          if (mid >= c.start - pol.before && mid <= c.end + pol.after) {
            used += c.size;
          }
        }
        if (used > peak) peak = used;
      }

      if (pol.capacity - peak >= pSize) {
        if (this.indexById[payload.id]) throw new Error("Duplicate id");
        const rec = {
          id: payload.id,
          resId: payload.resId,
          custId: payload.custId,
          size: pSize,
          prio: payload.prio || 0,
          start: payload.start,
          end: payload.end,
          status: "confirmed",
          ts: payload.ts || Date.now(),
        };
        this.allItems.push(rec);
        this.indexById[rec.id] = rec;
        if (auditLog) auditLog.push({ cmd, id: rec.id, status: "confirmed" });
        return { accepted: true, status: "confirmed", booking: rec, conflicts: [] };
      }

      if (payload.mode === "shift_next" && allowAutoShift) {
        const dur = payload.end - payload.start;
        let foundInterval: any = null;
        for (let cur = payload.start + step; cur <= payload.start + scanWindow; cur += step) {
          const cEnd = cur + dur;
          const cSd = new Date(cur);
          const cEd = new Date(cEnd);
          if (
            cSd.getUTCFullYear() === cEd.getUTCFullYear() &&
            cSd.getUTCMonth() === cEd.getUTCMonth() &&
            cSd.getUTCDate() === cEd.getUTCDate()
          ) {
            const cMid = Date.UTC(cSd.getUTCFullYear(), cSd.getUTCMonth(), cSd.getUTCDate());
            if (cur >= cMid + pol.openHr * 3600000 && cEnd <= cMid + pol.closeHr * 3600000) {
              const cbStart = cur - pol.before;
              const cbEnd = cEnd + pol.after;
              const cOverlaps: any[] = [];
              const cPts: number[] = [cbStart, cbEnd];
              for (let i = 0; i < this.allItems.length; i++) {
                const b = this.allItems[i];
                if (b.resId === payload.resId && b.status === "confirmed") {
                  const ebStart = b.start - pol.before;
                  const ebEnd = b.end + pol.after;
                  if (ebStart < cbEnd && cbStart < ebEnd) {
                    cOverlaps.push(b);
                    cPts.push(ebStart > cbStart ? ebStart : cbStart);
                    cPts.push(ebEnd < cbEnd ? ebEnd : cbEnd);
                  }
                }
              }
              cPts.sort((a, b) => a - b);
              let cPeak = 0;
              for (let i = 0; i < cPts.length - 1; i++) {
                const m = (cPts[i] + cPts[i + 1]) / 2;
                let u = 0;
                for (let j = 0; j < cOverlaps.length; j++) {
                  const oc = cOverlaps[j];
                  if (m >= oc.start - pol.before && m <= oc.end + pol.after) {
                    u += oc.size;
                  }
                }
                if (u > cPeak) cPeak = u;
              }
              if (pol.capacity - cPeak >= pSize) {
                foundInterval = { start: cur, end: cEnd };
                break;
              }
            }
          }
        }
        if (foundInterval) {
          const rec = {
            id: payload.id,
            resId: payload.resId,
            custId: payload.custId,
            size: pSize,
            prio: payload.prio || 0,
            start: foundInterval.start,
            end: foundInterval.end,
            status: "confirmed",
            ts: payload.ts || Date.now(),
          };
          this.allItems.push(rec);
          this.indexById[rec.id] = rec;
          return { accepted: true, status: "confirmed", booking: rec, conflicts };
        }
        return { accepted: false, status: "rejected", conflicts, reason: "No slot" };
      }

      if (payload.mode === "waitlist" && allowWaitlist) {
        let wCount = 0;
        for (let i = 0; i < this.allItems.length; i++) {
          if (this.allItems[i].resId === payload.resId && this.allItems[i].status === "waitlisted") {
            wCount++;
          }
        }
        if (wCount >= pol.maxWait) {
          return { accepted: false, status: "rejected", conflicts, reason: "Waitlist full" };
        }
        const rec = {
          id: payload.id,
          resId: payload.resId,
          custId: payload.custId,
          size: pSize,
          prio: payload.prio || 0,
          start: payload.start,
          end: payload.end,
          status: "waitlisted",
          ts: payload.ts || Date.now(),
        };
        this.allItems.push(rec);
        this.indexById[rec.id] = rec;
        return { accepted: true, status: "waitlisted", booking: rec, conflicts };
      }

      return { accepted: false, status: "rejected", conflicts, reason: "Conflict" };
    }

    if (cmd === "cancel") {
      const target = this.indexById[payload.id];
      if (!target) {
        if (strictCheck) throw new Error("Unknown booking");
        return { cancelledId: payload.id, promoted: [] };
      }
      const wasConfirmed = target.status === "confirmed";
      target.status = "cancelled";
      const promoted: any[] = [];
      if (wasConfirmed) {
        const pol = this.resMap[target.resId];
        const waiting: any[] = [];
        for (let i = 0; i < this.allItems.length; i++) {
          if (this.allItems[i].resId === target.resId && this.allItems[i].status === "waitlisted") {
            waiting.push(this.allItems[i]);
          }
        }
        waiting.sort((a, b) => (b.prio !== a.prio ? b.prio - a.prio : a.ts - b.ts));
        for (let w = 0; w < waiting.length; w++) {
          const cand = waiting[w];
          const wbStart = cand.start - pol.before;
          const wbEnd = cand.end + pol.after;
          const ov: any[] = [];
          const wPts: number[] = [wbStart, wbEnd];
          for (let i = 0; i < this.allItems.length; i++) {
            const b = this.allItems[i];
            if (b.resId === target.resId && b.status === "confirmed") {
              const ebStart = b.start - pol.before;
              const ebEnd = b.end + pol.after;
              if (ebStart < wbEnd && wbStart < ebEnd) {
                ov.push(b);
                wPts.push(ebStart > wbStart ? ebStart : wbStart);
                wPts.push(ebEnd < wbEnd ? ebEnd : wbEnd);
              }
            }
          }
          wPts.sort((a, b) => a - b);
          let wPeak = 0;
          for (let i = 0; i < wPts.length - 1; i++) {
            const m = (wPts[i] + wPts[i + 1]) / 2;
            let u = 0;
            for (let j = 0; j < ov.length; j++) {
              const oc = ov[j];
              if (m >= oc.start - pol.before && m <= oc.end + pol.after) {
                u += oc.size;
              }
            }
            if (u > wPeak) wPeak = u;
          }
          if (pol.capacity - wPeak >= cand.size) {
            cand.status = "confirmed";
            promoted.push(cand);
          }
        }
      }
      return { cancelledId: payload.id, promoted };
    }

    if (cmd === "slots") {
      const pol = this.resMap[payload.resId];
      if (!pol) throw new Error("Missing policy");
      const out: any[] = [];
      const openMs = payload.dayStart + pol.openHr * 3600000;
      const closeMs = payload.dayStart + pol.closeHr * 3600000;
      const dur = payload.slotLen > 0 ? payload.slotLen : 1800000;
      for (let t = openMs; t + dur <= closeMs; t += step) {
        const sbStart = t - pol.before;
        const sbEnd = t + dur + pol.after;
        const ov: any[] = [];
        const sPts: number[] = [sbStart, sbEnd];
        for (let i = 0; i < this.allItems.length; i++) {
          const b = this.allItems[i];
          if (b.resId === payload.resId && b.status === "confirmed") {
            const ebStart = b.start - pol.before;
            const ebEnd = b.end + pol.after;
            if (ebStart < sbEnd && sbStart < ebEnd) {
              ov.push(b);
              sPts.push(ebStart > sbStart ? ebStart : sbStart);
              sPts.push(ebEnd < sbEnd ? ebEnd : sbEnd);
            }
          }
        }
        sPts.sort((a, b) => a - b);
        let sPeak = 0;
        for (let i = 0; i < sPts.length - 1; i++) {
          const m = (sPts[i] + sPts[i + 1]) / 2;
          let u = 0;
          for (let j = 0; j < ov.length; j++) {
            const oc = ov[j];
            if (m >= oc.start - pol.before && m <= oc.end + pol.after) {
              u += oc.size;
            }
          }
          if (u > sPeak) sPeak = u;
        }
        if (pol.capacity - sPeak > 0) {
          out.push({ start: t, end: t + dur, remaining: pol.capacity - sPeak });
        }
      }
      return out;
    }

    return null;
  }
}
