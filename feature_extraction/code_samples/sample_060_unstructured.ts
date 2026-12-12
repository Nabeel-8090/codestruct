export interface MegaBillingConfig {
  taxBps: number;
  dunningDays: number[];
  autoCancelOnExhaust: boolean;
  defaultCurrency?: string;
  allowCrossCurrency?: boolean;
  gateway?: any;
  onAuditEvent?: (ev: any) => void;
  flags?: Record<string, any>;
}

export interface MegaSubscriptionState {
  subscriptionId: string;
  accountId: string;
  planId: string;
  seatCount: number;
  status: string;
  currency: string;
  periodStartMs: number;
  periodEndMs: number;
  trialEndMs?: number | null;
  couponId?: string | null;
  creditCents: number;
  dunningAttempts: number;
  firstFailureMs: number | null;
  nextRetryMs: number | null;
  dunningExhausted: boolean;
  dunningLog: Array<any>;
  version: number;
  metadata?: Record<string, any>;
}

export class MonolithicBillingManager {
  public plans: Record<string, any> = {};
  public coupons: Record<string, any> = {};
  public subscriptions: Record<string, MegaSubscriptionState> = {};
  public invoices: Record<string, Array<any>> = {};
  public auditEvents: Array<any> = [];
  public nextIdSeq = 1;

  constructor(public config: MegaBillingConfig) {}

  public registerPlanOrCoupon(kind: string, data: any): void {
    if (kind === 'plan') this.plans[data.planId] = data;
    else if (kind === 'coupon') this.coupons[data.couponId] = data;
  }

  public executeBillingOperation(
    operation: string,
    subscriptionId: string,
    accountId: string,
    planId: string,
    seatCount: number,
    nowMs: number,
    trialDays: number,
    couponId: string | null,
    overrideTaxBps: number | null,
    skipGateway: boolean,
    dryRun: boolean,
    reasonTag: string,
  ): { subscription: any; invoice: any; charged: boolean; ok: boolean } {
    const dayMs = 86400000;
    const effectiveTaxBps = overrideTaxBps !== null ? overrideTaxBps : this.config.taxBps;

    if (operation === 'create') {
      if (this.subscriptions[subscriptionId]) throw new Error('Duplicate subscription: ' + subscriptionId);
      if (seatCount < 1) throw new Error('Invalid seat count');
      const plan = this.plans[planId];
      if (!plan) throw new Error('Missing plan: ' + planId);

      const isTrial = trialDays > 0;
      const periodDays = plan.interval === 'annual' ? 365 : 30;
      const periodEnd = isTrial ? nowMs + trialDays * dayMs : nowMs + periodDays * dayMs;
      const sub: MegaSubscriptionState = {
        subscriptionId,
        accountId,
        planId,
        seatCount,
        status: isTrial ? 'trialing' : 'active',
        currency: plan.currency || this.config.defaultCurrency || 'USD',
        periodStartMs: nowMs,
        periodEndMs: periodEnd,
        trialEndMs: isTrial ? periodEnd : null,
        couponId: couponId || null,
        creditCents: 0,
        dunningAttempts: 0,
        firstFailureMs: null,
        nextRetryMs: null,
        dunningExhausted: false,
        dunningLog: [],
        version: 1,
        metadata: { createdReason: reasonTag },
      };

      if (!dryRun) {
        this.subscriptions[subscriptionId] = sub;
        this.invoices[subscriptionId] = [];
      }
      if (isTrial) {
        this.auditEvents.push({ op: 'create_trial', subscriptionId, at: nowMs });
        if (this.config.onAuditEvent) this.config.onAuditEvent({ op: 'create_trial', subscriptionId });
        return { subscription: sub, invoice: null, charged: false, ok: true };
      }

      const billableSeats = Math.max(0, seatCount - (plan.includedSeats || 0));
      const lines: any[] = [{
        lineId: 'line-' + this.nextIdSeq++,
        kind: 'base_plan',
        description: plan.name + ' (' + plan.interval + ')',
        quantity: 1,
        unitPriceCents: plan.basePriceCents,
        amountCents: plan.basePriceCents,
        periodStartMs: nowMs,
        periodEndMs: periodEnd,
      }];
      if (billableSeats > 0) {
        lines.push({
          lineId: 'line-' + this.nextIdSeq++,
          kind: 'seat_charge',
          description: 'Additional seats (' + billableSeats + ')',
          quantity: billableSeats,
          unitPriceCents: plan.perSeatPriceCents,
          amountCents: billableSeats * plan.perSeatPriceCents,
          periodStartMs: nowMs,
          periodEndMs: periodEnd,
        });
      }

      let positiveSum = 0;
      let netSum = 0;
      for (let i = 0; i < lines.length; i++) {
        netSum += lines[i].amountCents;
        if (lines[i].amountCents > 0) positiveSum += lines[i].amountCents;
      }

      let discountCents = 0;
      if (sub.couponId && this.coupons[sub.couponId]) {
        const c = this.coupons[sub.couponId];
        if (!c.expiresAtMs || nowMs <= c.expiresAtMs) {
          const pct = c.percentOff ? Math.round((positiveSum * c.percentOff) / 100) : 0;
          discountCents = Math.min(positiveSum, pct + (c.amountOffCents || 0));
          if (discountCents > 0) {
            lines.push({ lineId: 'line-' + this.nextIdSeq++, kind: 'discount', description: 'Discount ' + c.couponId, quantity: 1, unitPriceCents: -discountCents, amountCents: -discountCents, periodStartMs: nowMs, periodEndMs: nowMs });
          }
        }
      }

      const taxable = Math.max(0, netSum - discountCents);
      const taxCents = Math.round((taxable * effectiveTaxBps) / 10000);
      if (taxCents > 0) {
        lines.push({ lineId: 'line-' + this.nextIdSeq++, kind: 'tax', description: 'Tax', quantity: 1, unitPriceCents: taxCents, amountCents: taxCents, periodStartMs: nowMs, periodEndMs: nowMs });
      }

      const totalDue = Math.max(0, netSum - discountCents + taxCents);
      const inv: any = {
        invoiceId: 'inv-' + this.nextIdSeq++,
        subscriptionId,
        accountId,
        currency: sub.currency,
        status: totalDue === 0 ? 'paid' : 'open',
        issuedAtMs: nowMs,
        dueAtMs: nowMs,
        paidAtMs: totalDue === 0 ? nowMs : null,
        subtotalCents: netSum,
        discountCents,
        taxCents,
        creditAppliedCents: 0,
        totalDueCents: totalDue,
        lines,
      };
      if (!dryRun) this.invoices[subscriptionId].push(inv);

      let charged = false;
      let ok = true;
      if (totalDue > 0 && !skipGateway && !dryRun && this.config.gateway) {
        charged = true;
        const payRes = this.config.gateway.charge(accountId, totalDue, sub.currency, subscriptionId + '-init');
        if (payRes && payRes.succeeded) {
          inv.status = 'paid';
          inv.paidAtMs = nowMs;
        } else {
          ok = false;
          sub.status = 'past_due';
          sub.dunningAttempts = 1;
          sub.firstFailureMs = nowMs;
          if (this.config.dunningDays && this.config.dunningDays.length > 0) {
            sub.nextRetryMs = nowMs + this.config.dunningDays[0] * dayMs;
            sub.dunningExhausted = false;
          } else {
            sub.nextRetryMs = null;
            sub.dunningExhausted = true;
          }
          sub.dunningLog.push({ attempt: 1, at: nowMs, ok: false, code: payRes?.failureCode || 'DECLINED' });
        }
      }
      return { subscription: sub, invoice: inv, charged, ok };
    } else if (operation === 'change_plan') {
      const sub = this.subscriptions[subscriptionId];
      if (!sub || sub.status === 'canceled' || sub.status === 'unpaid') throw new Error('Inactive subscription: ' + subscriptionId);
      if (sub.planId === planId) return { subscription: sub, invoice: null, charged: false, ok: true };
      const oldPlan = this.plans[sub.planId];
      const newPlan = this.plans[planId];
      if (!oldPlan || !newPlan) throw new Error('Invalid plan change target');
      if (oldPlan.currency !== newPlan.currency && !this.config.allowCrossCurrency) throw new Error('Currency mismatch');

      const span = sub.periodEndMs - sub.periodStartMs;
      const rem = sub.periodEndMs - nowMs;
      const ratio = span > 0 ? Math.max(0, Math.min(1, rem / span)) : 0;

      const oldSeatsBillable = Math.max(0, sub.seatCount - (oldPlan.includedSeats || 0));
      const newSeatsBillable = Math.max(0, sub.seatCount - (newPlan.includedSeats || 0));
      const oldTotal = oldPlan.basePriceCents + oldSeatsBillable * oldPlan.perSeatPriceCents;
      const newTotal = newPlan.basePriceCents + newSeatsBillable * newPlan.perSeatPriceCents;
      const unusedCredit = Math.round(oldTotal * ratio);
      const proratedNew = Math.round(newTotal * ratio);

      sub.planId = newPlan.planId;
      sub.version += 1;
      if (newPlan.tierRank < oldPlan.tierRank && proratedNew <= unusedCredit) {
        sub.creditCents += unusedCredit - proratedNew;
        return { subscription: sub, invoice: null, charged: false, ok: true };
      }

      const lines: any[] = [
        { lineId: 'line-' + this.nextIdSeq++, kind: 'proration_credit', description: 'Unused time on ' + oldPlan.name, quantity: 1, unitPriceCents: -unusedCredit, amountCents: -unusedCredit, periodStartMs: nowMs, periodEndMs: sub.periodEndMs },
        { lineId: 'line-' + this.nextIdSeq++, kind: 'proration_charge', description: 'Remaining time on ' + newPlan.name, quantity: 1, unitPriceCents: proratedNew, amountCents: proratedNew, periodStartMs: nowMs, periodEndMs: sub.periodEndMs },
      ];

      let positiveSum = 0;
      let netSum = 0;
      for (let i = 0; i < lines.length; i++) {
        netSum += lines[i].amountCents;
        if (lines[i].amountCents > 0) positiveSum += lines[i].amountCents;
      }

      let discountCents = 0;
      if (sub.couponId && this.coupons[sub.couponId]) {
        const c = this.coupons[sub.couponId];
        if (!c.expiresAtMs || nowMs <= c.expiresAtMs) {
          const pct = c.percentOff ? Math.round((positiveSum * c.percentOff) / 100) : 0;
          discountCents = Math.min(positiveSum, pct + (c.amountOffCents || 0));
          if (discountCents > 0) {
            lines.push({ lineId: 'line-' + this.nextIdSeq++, kind: 'discount', description: 'Discount ' + c.couponId, quantity: 1, unitPriceCents: -discountCents, amountCents: -discountCents, periodStartMs: nowMs, periodEndMs: nowMs });
          }
        }
      }

      const taxable = Math.max(0, netSum - discountCents);
      const taxCents = Math.round((taxable * effectiveTaxBps) / 10000);
      if (taxCents > 0) {
        lines.push({ lineId: 'line-' + this.nextIdSeq++, kind: 'tax', description: 'Tax', quantity: 1, unitPriceCents: taxCents, amountCents: taxCents, periodStartMs: nowMs, periodEndMs: nowMs });
      }

      const rawTotal = netSum - discountCents + taxCents;
      let creditApplied = 0;
      let totalDue = rawTotal;
      if (rawTotal > 0 && sub.creditCents > 0) {
        creditApplied = Math.min(rawTotal, sub.creditCents);
        sub.creditCents -= creditApplied;
        totalDue = rawTotal - creditApplied;
      } else if (rawTotal < 0) {
        sub.creditCents += Math.abs(rawTotal);
        totalDue = 0;
      }

      const inv: any = {
        invoiceId: 'inv-' + this.nextIdSeq++,
        subscriptionId,
        accountId: sub.accountId,
        currency: sub.currency,
        status: totalDue === 0 ? 'paid' : 'open',
        issuedAtMs: nowMs,
        dueAtMs: nowMs,
        paidAtMs: totalDue === 0 ? nowMs : null,
        subtotalCents: netSum,
        discountCents,
        taxCents,
        creditAppliedCents: creditApplied,
        totalDueCents: totalDue,
        lines,
      };
      if (!dryRun) this.invoices[subscriptionId].push(inv);

      let charged = false;
      let ok = true;
      if (totalDue > 0 && !skipGateway && !dryRun && this.config.gateway) {
        charged = true;
        const payRes = this.config.gateway.charge(sub.accountId, totalDue, sub.currency, subscriptionId + '-plan-' + sub.version);
        if (payRes && payRes.succeeded) {
          inv.status = 'paid';
          inv.paidAtMs = nowMs;
        } else {
          ok = false;
          sub.status = 'past_due';
          sub.dunningAttempts += 1;
          if (sub.firstFailureMs === null) sub.firstFailureMs = nowMs;
          const idx = sub.dunningAttempts - 1;
          if (this.config.dunningDays && idx < this.config.dunningDays.length) {
            sub.nextRetryMs = sub.firstFailureMs + this.config.dunningDays[idx] * dayMs;
            sub.dunningExhausted = false;
          } else {
            sub.nextRetryMs = null;
            sub.dunningExhausted = true;
          }
          sub.dunningLog.push({ attempt: sub.dunningAttempts, at: nowMs, ok: false });
        }
      }
      return { subscription: sub, invoice: inv, charged, ok };
    } else if (operation === 'update_seats') {
      const sub = this.subscriptions[subscriptionId];
      if (!sub || sub.status === 'canceled' || sub.status === 'unpaid') throw new Error('Inactive subscription: ' + subscriptionId);
      if (seatCount < 1) throw new Error('Invalid seat count');
      if (sub.seatCount === seatCount) return { subscription: sub, invoice: null, charged: false, ok: true };

      const plan = this.plans[sub.planId];
      const span = sub.periodEndMs - sub.periodStartMs;
      const rem = sub.periodEndMs - nowMs;
      const ratio = span > 0 ? Math.max(0, Math.min(1, rem / span)) : 0;
      const prevBillable = Math.max(0, sub.seatCount - (plan.includedSeats || 0));
      const nextBillable = Math.max(0, seatCount - (plan.includedSeats || 0));
      const deltaCents = Math.round((nextBillable - prevBillable) * plan.perSeatPriceCents * ratio);
      const oldSeatCount = sub.seatCount;
      sub.seatCount = seatCount;
      sub.version += 1;

      if (deltaCents === 0) return { subscription: sub, invoice: null, charged: false, ok: true };

      const lines: any[] = [{
        lineId: 'line-' + this.nextIdSeq++,
        kind: deltaCents > 0 ? 'proration_charge' : 'proration_credit',
        description: 'Seat adjustment ' + oldSeatCount + ' -> ' + seatCount,
        quantity: 1,
        unitPriceCents: deltaCents,
        amountCents: deltaCents,
        periodStartMs: nowMs,
        periodEndMs: sub.periodEndMs,
      }];

      const taxCents = deltaCents > 0 ? Math.round((deltaCents * effectiveTaxBps) / 10000) : 0;
      if (taxCents > 0) {
        lines.push({ lineId: 'line-' + this.nextIdSeq++, kind: 'tax', description: 'Tax', quantity: 1, unitPriceCents: taxCents, amountCents: taxCents, periodStartMs: nowMs, periodEndMs: nowMs });
      }

      const rawTotal = deltaCents + taxCents;
      let creditApplied = 0;
      let totalDue = rawTotal;
      if (rawTotal > 0 && sub.creditCents > 0) {
        creditApplied = Math.min(rawTotal, sub.creditCents);
        sub.creditCents -= creditApplied;
        totalDue = rawTotal - creditApplied;
      } else if (rawTotal < 0) {
        sub.creditCents += Math.abs(rawTotal);
        totalDue = 0;
      }

      const inv: any = {
        invoiceId: 'inv-' + this.nextIdSeq++,
        subscriptionId,
        accountId: sub.accountId,
        currency: sub.currency,
        status: totalDue === 0 ? 'paid' : 'open',
        issuedAtMs: nowMs,
        dueAtMs: nowMs,
        paidAtMs: totalDue === 0 ? nowMs : null,
        subtotalCents: deltaCents,
        discountCents: 0,
        taxCents,
        creditAppliedCents: creditApplied,
        totalDueCents: totalDue,
        lines,
      };
      if (!dryRun) this.invoices[subscriptionId].push(inv);

      let charged = false;
      let ok = true;
      if (totalDue > 0 && !skipGateway && !dryRun && this.config.gateway) {
        charged = true;
        const payRes = this.config.gateway.charge(sub.accountId, totalDue, sub.currency, subscriptionId + '-seats-' + sub.version);
        if (payRes && payRes.succeeded) {
          inv.status = 'paid';
          inv.paidAtMs = nowMs;
        } else {
          ok = false;
          sub.status = 'past_due';
          sub.dunningAttempts += 1;
          if (sub.firstFailureMs === null) sub.firstFailureMs = nowMs;
          const idx = sub.dunningAttempts - 1;
          if (this.config.dunningDays && idx < this.config.dunningDays.length) {
            sub.nextRetryMs = sub.firstFailureMs + this.config.dunningDays[idx] * dayMs;
            sub.dunningExhausted = false;
          } else {
            sub.nextRetryMs = null;
            sub.dunningExhausted = true;
          }
          sub.dunningLog.push({ attempt: sub.dunningAttempts, at: nowMs, ok: false });
        }
      }
      return { subscription: sub, invoice: inv, charged, ok };
    } else if (operation === 'renew') {
      const sub = this.subscriptions[subscriptionId];
      if (!sub || sub.status === 'canceled' || sub.status === 'unpaid') throw new Error('Inactive subscription: ' + subscriptionId);
      const plan = this.plans[sub.planId];
      const nextStart = sub.periodEndMs;
      const periodDays = plan.interval === 'annual' ? 365 : 30;
      const nextEnd = nextStart + periodDays * dayMs;

      sub.status = 'active';
      sub.trialEndMs = null;
      sub.periodStartMs = nextStart;
      sub.periodEndMs = nextEnd;
      sub.version += 1;

      const billableSeats = Math.max(0, sub.seatCount - (plan.includedSeats || 0));
      const lines: any[] = [{ lineId: 'line-' + this.nextIdSeq++, kind: 'base_plan', description: plan.name + ' (' + plan.interval + ')', quantity: 1, unitPriceCents: plan.basePriceCents, amountCents: plan.basePriceCents, periodStartMs: nextStart, periodEndMs: nextEnd }];
      if (billableSeats > 0) {
        lines.push({ lineId: 'line-' + this.nextIdSeq++, kind: 'seat_charge', description: 'Additional seats (' + billableSeats + ')', quantity: billableSeats, unitPriceCents: plan.perSeatPriceCents, amountCents: billableSeats * plan.perSeatPriceCents, periodStartMs: nextStart, periodEndMs: nextEnd });
      }

      let netSum = 0;
      for (let i = 0; i < lines.length; i++) netSum += lines[i].amountCents;

      let discountCents = 0;
      if (sub.couponId && this.coupons[sub.couponId]) {
        const c = this.coupons[sub.couponId];
        if (!c.expiresAtMs || nowMs <= c.expiresAtMs) {
          const pct = c.percentOff ? Math.round((netSum * c.percentOff) / 100) : 0;
          discountCents = Math.min(netSum, pct + (c.amountOffCents || 0));
        }
      }
      const taxable = Math.max(0, netSum - discountCents);
      const taxCents = Math.round((taxable * effectiveTaxBps) / 10000);
      const rawTotal = netSum - discountCents + taxCents;
      let creditApplied = 0;
      let totalDue = rawTotal;
      if (rawTotal > 0 && sub.creditCents > 0) {
        creditApplied = Math.min(rawTotal, sub.creditCents);
        sub.creditCents -= creditApplied;
        totalDue = rawTotal - creditApplied;
      }

      const inv: any = {
        invoiceId: 'inv-' + this.nextIdSeq++,
        subscriptionId,
        accountId: sub.accountId,
        currency: sub.currency,
        status: totalDue === 0 ? 'paid' : 'open',
        issuedAtMs: nowMs,
        dueAtMs: nowMs,
        paidAtMs: totalDue === 0 ? nowMs : null,
        subtotalCents: netSum,
        discountCents,
        taxCents,
        creditAppliedCents: creditApplied,
        totalDueCents: totalDue,
        lines,
      };
      if (!dryRun) this.invoices[subscriptionId].push(inv);

      let charged = false;
      let ok = true;
      if (totalDue > 0 && !skipGateway && !dryRun && this.config.gateway) {
        charged = true;
        const payRes = this.config.gateway.charge(sub.accountId, totalDue, sub.currency, subscriptionId + '-renew-' + sub.version);
        if (payRes && payRes.succeeded) {
          inv.status = 'paid';
          inv.paidAtMs = nowMs;
        } else {
          ok = false;
          sub.status = 'past_due';
          sub.dunningAttempts += 1;
          if (sub.firstFailureMs === null) sub.firstFailureMs = nowMs;
          const idx = sub.dunningAttempts - 1;
          if (this.config.dunningDays && idx < this.config.dunningDays.length) {
            sub.nextRetryMs = sub.firstFailureMs + this.config.dunningDays[idx] * dayMs;
            sub.dunningExhausted = false;
          } else {
            sub.nextRetryMs = null;
            sub.dunningExhausted = true;
          }
          sub.dunningLog.push({ attempt: sub.dunningAttempts, at: nowMs, ok: false });
        }
      }
      return { subscription: sub, invoice: inv, charged, ok };
    } else if (operation === 'dunning_tick') {
      const sub = this.subscriptions[subscriptionId];
      if (!sub) throw new Error('Missing subscription');
      if (sub.status !== 'past_due' || sub.dunningExhausted || sub.nextRetryMs === null || nowMs < sub.nextRetryMs) {
        return { subscription: sub, invoice: null, charged: false, ok: false };
      }
      const list = this.invoices[subscriptionId] || [];
      let openInv: any = null;
      for (let i = list.length - 1; i >= 0; i--) {
        if (list[i].status === 'open') {
          openInv = list[i];
          break;
        }
      }
      if (!openInv) {
        sub.status = 'active';
        sub.dunningAttempts = 0;
        sub.firstFailureMs = null;
        sub.nextRetryMs = null;
        return { subscription: sub, invoice: null, charged: false, ok: true };
      }
      const payRes = this.config.gateway.charge(sub.accountId, openInv.totalDueCents, openInv.currency, openInv.invoiceId + '-retry-' + (sub.dunningAttempts + 1));
      if (payRes && payRes.succeeded) {
        openInv.status = 'paid';
        openInv.paidAtMs = nowMs;
        sub.status = 'active';
        sub.dunningLog.push({ attempt: sub.dunningAttempts + 1, at: nowMs, ok: true });
        sub.dunningAttempts = 0;
        sub.firstFailureMs = null;
        sub.nextRetryMs = null;
        sub.version += 1;
        return { subscription: sub, invoice: openInv, charged: true, ok: true };
      } else {
        sub.dunningAttempts += 1;
        const idx = sub.dunningAttempts - 1;
        if (this.config.dunningDays && idx < this.config.dunningDays.length) {
          sub.nextRetryMs = (sub.firstFailureMs || nowMs) + this.config.dunningDays[idx] * dayMs;
        } else {
          sub.nextRetryMs = null;
          sub.dunningExhausted = true;
          openInv.status = 'uncollectible';
          sub.status = this.config.autoCancelOnExhaust ? 'canceled' : 'unpaid';
        }
        sub.dunningLog.push({ attempt: sub.dunningAttempts, at: nowMs, ok: false });
        sub.version += 1;
        return { subscription: sub, invoice: openInv, charged: true, ok: false };
      }
    }
    throw new Error('Unsupported operation: ' + operation);
  }
}
