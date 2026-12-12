export type CurrencyCode = 'USD' | 'EUR' | 'GBP';
export type BillingInterval = 'monthly' | 'annual';
export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid';
export type InvoiceStatus = 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
export type LineItemKind =
  | 'base_plan'
  | 'seat_charge'
  | 'proration_credit'
  | 'proration_charge'
  | 'discount'
  | 'tax';

export interface PlanDefinition {
  planId: string;
  name: string;
  interval: BillingInterval;
  currency: CurrencyCode;
  basePriceCents: number;
  perSeatPriceCents: number;
  includedSeats: number;
  tierRank: number;
}

export interface CouponDefinition {
  couponId: string;
  percentOff?: number;
  amountOffCents?: number;
  expiresAtMs?: number;
}

export interface DunningPolicy {
  retryOffsetsDays: readonly number[];
  cancelAfterFinalFailure: boolean;
}

export interface DunningAttempt {
  attemptNumber: number;
  attemptedAtMs: number;
  succeeded: boolean;
  failureCode?: string;
}

export interface DunningState {
  attemptCount: number;
  firstFailureAtMs: number | null;
  nextRetryAtMs: number | null;
  exhausted: boolean;
  history: DunningAttempt[];
}

export interface SubscriptionRecord {
  subscriptionId: string;
  accountId: string;
  planId: string;
  seatCount: number;
  status: SubscriptionStatus;
  currency: CurrencyCode;
  currentPeriodStartMs: number;
  currentPeriodEndMs: number;
  trialEndMs: number | null;
  couponId: string | null;
  creditBalanceCents: number;
  dunning: DunningState;
  version: number;
}

export interface InvoiceLineItem {
  lineId: string;
  kind: LineItemKind;
  description: string;
  quantity: number;
  unitPriceCents: number;
  amountCents: number;
  periodStartMs: number;
  periodEndMs: number;
}

export interface InvoiceRecord {
  invoiceId: string;
  subscriptionId: string;
  accountId: string;
  currency: CurrencyCode;
  status: InvoiceStatus;
  issuedAtMs: number;
  dueAtMs: number;
  paidAtMs: number | null;
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  creditAppliedCents: number;
  totalDueCents: number;
  lines: InvoiceLineItem[];
}

export interface PaymentResult {
  succeeded: boolean;
  transactionId?: string;
  failureCode?: string;
}

export interface PaymentGateway {
  charge(accountId: string, amountCents: number, currency: CurrencyCode, idempotencyKey: string): PaymentResult;
}

export interface BillingOperationOutcome {
  subscription: SubscriptionRecord;
  invoice: InvoiceRecord | null;
  paymentAttempted: boolean;
  paymentSucceeded: boolean;
}

export interface CreateSubscriptionInput {
  subscriptionId: string;
  accountId: string;
  planId: string;
  seatCount: number;
  startAtMs: number;
  trialDays?: number;
  couponId?: string | null;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function roundCents(value: number): number {
  return Math.round(value);
}

function computeNextPeriodEnd(startMs: number, interval: BillingInterval): number {
  const days = interval === 'annual' ? 365 : 30;
  return startMs + days * MS_PER_DAY;
}

function computeRemainingRatio(changeAtMs: number, periodStartMs: number, periodEndMs: number): number {
  const totalSpan = periodEndMs - periodStartMs;
  if (totalSpan <= 0) return 0;
  const remaining = periodEndMs - changeAtMs;
  if (remaining <= 0) return 0;
  return Math.min(1, remaining / totalSpan);
}

function calculatePlanChargeCents(plan: PlanDefinition, seatCount: number) {
  const billableSeats = Math.max(0, seatCount - plan.includedSeats);
  const baseCents = plan.basePriceCents;
  const seatCents = billableSeats * plan.perSeatPriceCents;
  return { baseCents, billableSeats, seatCents, totalCents: baseCents + seatCents };
}

function createInitialDunningState(): DunningState {
  return { attemptCount: 0, firstFailureAtMs: null, nextRetryAtMs: null, exhausted: false, history: [] };
}

export class PlanCatalog {
  private readonly plans = new Map<string, PlanDefinition>();
  register(plan: PlanDefinition): void { this.plans.set(plan.planId, plan); }
  getOrThrow(planId: string): PlanDefinition {
    const plan = this.plans.get(planId);
    if (!plan) throw new Error(`Unknown plan: ${planId}`);
    return plan;
  }
}

export class CouponRegistry {
  private readonly coupons = new Map<string, CouponDefinition>();
  register(coupon: CouponDefinition): void { this.coupons.set(coupon.couponId, coupon); }
  resolveActive(couponId: string | null, atMs: number): CouponDefinition | null {
    if (!couponId) return null;
    const coupon = this.coupons.get(couponId);
    if (!coupon) return null;
    if (coupon.expiresAtMs !== undefined && atMs > coupon.expiresAtMs) return null;
    return coupon;
  }
}

export class InvoiceBuilder {
  private sequence = 0;

  buildFromLines(params: {
    subscriptionId: string;
    accountId: string;
    currency: CurrencyCode;
    issuedAtMs: number;
    dueAtMs: number;
    lines: InvoiceLineItem[];
    coupon: CouponDefinition | null;
    taxRateBps: number;
    availableCreditCents: number;
  }): { invoice: InvoiceRecord; remainingCreditCents: number } {
    const positiveSubtotal = params.lines.filter((l) => l.amountCents > 0).reduce((s, l) => s + l.amountCents, 0);
    const netSubtotal = params.lines.reduce((s, l) => s + l.amountCents, 0);
    const discountCents = this.computeDiscount(positiveSubtotal, params.coupon);
    const allLines = [...params.lines];

    if (discountCents > 0) {
      allLines.push(this.createLine('discount', `Coupon (${params.coupon?.couponId ?? 'promo'})`, 1, -discountCents, params.issuedAtMs, params.issuedAtMs));
    }

    const taxableCents = Math.max(0, netSubtotal - discountCents);
    const taxCents = roundCents((taxableCents * params.taxRateBps) / 10000);
    if (taxCents > 0) {
      allLines.push(this.createLine('tax', `Tax (${(params.taxRateBps / 100).toFixed(2)}%)`, 1, taxCents, params.issuedAtMs, params.issuedAtMs));
    }

    const rawTotal = netSubtotal - discountCents + taxCents;
    let creditAppliedCents = 0;
    let remainingCreditCents = params.availableCreditCents;
    let totalDueCents = rawTotal;

    if (rawTotal > 0 && remainingCreditCents > 0) {
      creditAppliedCents = Math.min(rawTotal, remainingCreditCents);
      remainingCreditCents -= creditAppliedCents;
      totalDueCents = rawTotal - creditAppliedCents;
    } else if (rawTotal < 0) {
      remainingCreditCents += Math.abs(rawTotal);
      totalDueCents = 0;
    }

    this.sequence += 1;
    const settled = totalDueCents === 0;
    const invoice: InvoiceRecord = {
      invoiceId: `inv-${this.sequence}`,
      subscriptionId: params.subscriptionId,
      accountId: params.accountId,
      currency: params.currency,
      status: settled ? 'paid' : 'open',
      issuedAtMs: params.issuedAtMs,
      dueAtMs: params.dueAtMs,
      paidAtMs: settled ? params.issuedAtMs : null,
      subtotalCents: netSubtotal,
      discountCents,
      taxCents,
      creditAppliedCents,
      totalDueCents,
      lines: allLines,
    };
    return { invoice, remainingCreditCents };
  }

  createLine(
    kind: LineItemKind,
    description: string,
    quantity: number,
    unitPriceCents: number,
    periodStartMs: number,
    periodEndMs: number,
  ): InvoiceLineItem {
    this.sequence += 1;
    return { lineId: `line-${this.sequence}`, kind, description, quantity, unitPriceCents, amountCents: quantity * unitPriceCents, periodStartMs, periodEndMs };
  }

  private computeDiscount(positiveSubtotal: number, coupon: CouponDefinition | null): number {
    if (!coupon || positiveSubtotal <= 0) return 0;
    const percentDiscount = coupon.percentOff ? roundCents((positiveSubtotal * coupon.percentOff) / 100) : 0;
    return Math.min(positiveSubtotal, percentDiscount + (coupon.amountOffCents ?? 0));
  }
}

export class DunningScheduler {
  constructor(private readonly policy: DunningPolicy) {}

  recordFailure(state: DunningState, attemptedAtMs: number, failureCode: string): DunningState {
    const firstFailureAtMs = state.firstFailureAtMs ?? attemptedAtMs;
    const attemptNumber = state.attemptCount + 1;
    const history = [...state.history, { attemptNumber, attemptedAtMs, succeeded: false, failureCode }];
    const offsetIndex = attemptNumber - 1;
    const hasMoreRetries = offsetIndex < this.policy.retryOffsetsDays.length;
    const nextRetryAtMs = hasMoreRetries
      ? firstFailureAtMs + this.policy.retryOffsetsDays[offsetIndex] * MS_PER_DAY
      : null;
    return { attemptCount: attemptNumber, firstFailureAtMs, nextRetryAtMs, exhausted: !hasMoreRetries, history };
  }

  recordSuccess(state: DunningState, attemptedAtMs: number): DunningState {
    const attemptNumber = state.attemptCount + 1;
    return {
      attemptCount: 0,
      firstFailureAtMs: null,
      nextRetryAtMs: null,
      exhausted: false,
      history: [...state.history, { attemptNumber, attemptedAtMs, succeeded: true }],
    };
  }

  isRetryDue(state: DunningState, nowMs: number): boolean {
    return !state.exhausted && state.nextRetryAtMs !== null && nowMs >= state.nextRetryAtMs;
  }

  shouldCancel(state: DunningState): boolean {
    return state.exhausted && this.policy.cancelAfterFinalFailure;
  }
}

export class SubscriptionBillingEngine {
  private readonly subscriptions = new Map<string, SubscriptionRecord>();
  private readonly invoicesBySub = new Map<string, InvoiceRecord[]>();
  private readonly invoiceBuilder = new InvoiceBuilder();
  private readonly dunningScheduler: DunningScheduler;

  constructor(
    private readonly catalog: PlanCatalog,
    private readonly coupons: CouponRegistry,
    private readonly gateway: PaymentGateway,
    dunningPolicy: DunningPolicy,
    private readonly taxRateBps: number,
  ) {
    this.dunningScheduler = new DunningScheduler(dunningPolicy);
  }

  createSubscription(input: CreateSubscriptionInput): BillingOperationOutcome {
    if (this.subscriptions.has(input.subscriptionId)) throw new Error(`Duplicate subscription: ${input.subscriptionId}`);
    if (input.seatCount < 1) throw new Error('Seat count must be at least 1');

    const plan = this.catalog.getOrThrow(input.planId);
    const hasTrial = (input.trialDays ?? 0) > 0;
    const trialEndMs = hasTrial ? input.startAtMs + (input.trialDays ?? 0) * MS_PER_DAY : null;
    const periodEndMs = trialEndMs ?? computeNextPeriodEnd(input.startAtMs, plan.interval);

    const record: SubscriptionRecord = {
      subscriptionId: input.subscriptionId,
      accountId: input.accountId,
      planId: plan.planId,
      seatCount: input.seatCount,
      status: hasTrial ? 'trialing' : 'active',
      currency: plan.currency,
      currentPeriodStartMs: input.startAtMs,
      currentPeriodEndMs: periodEndMs,
      trialEndMs,
      couponId: input.couponId ?? null,
      creditBalanceCents: 0,
      dunning: createInitialDunningState(),
      version: 1,
    };

    this.subscriptions.set(record.subscriptionId, record);
    this.invoicesBySub.set(record.subscriptionId, []);

    if (hasTrial) {
      return { subscription: record, invoice: null, paymentAttempted: false, paymentSucceeded: true };
    }
    const lines = this.buildPlanPeriodLines(plan, record.seatCount, record.currentPeriodStartMs, record.currentPeriodEndMs);
    return this.finalizeInvoiceAndCharge(record, lines, input.startAtMs, 'initial');
  }

  changePlan(subscriptionId: string, newPlanId: string, changeAtMs: number): BillingOperationOutcome {
    const sub = this.getActiveSubOrThrow(subscriptionId);
    if (sub.planId === newPlanId) {
      return { subscription: sub, invoice: null, paymentAttempted: false, paymentSucceeded: true };
    }

    const oldPlan = this.catalog.getOrThrow(sub.planId);
    const newPlan = this.catalog.getOrThrow(newPlanId);
    if (oldPlan.currency !== newPlan.currency) throw new Error('Cross-currency plan change is not supported');

    const ratio = computeRemainingRatio(changeAtMs, sub.currentPeriodStartMs, sub.currentPeriodEndMs);
    const unusedCreditCents = roundCents(calculatePlanChargeCents(oldPlan, sub.seatCount).totalCents * ratio);
    const proratedNewCents = roundCents(calculatePlanChargeCents(newPlan, sub.seatCount).totalCents * ratio);
    const updatedSub: SubscriptionRecord = { ...sub, planId: newPlan.planId, version: sub.version + 1 };

    const isDowngrade = newPlan.tierRank < oldPlan.tierRank;
    if (isDowngrade && proratedNewCents <= unusedCreditCents) {
      const savedSub: SubscriptionRecord = {
        ...updatedSub,
        creditBalanceCents: updatedSub.creditBalanceCents + (unusedCreditCents - proratedNewCents),
      };
      this.subscriptions.set(savedSub.subscriptionId, savedSub);
      return { subscription: savedSub, invoice: null, paymentAttempted: false, paymentSucceeded: true };
    }

    const lines = [
      this.invoiceBuilder.createLine('proration_credit', `Unused time on ${oldPlan.name}`, 1, -unusedCreditCents, changeAtMs, sub.currentPeriodEndMs),
      this.invoiceBuilder.createLine('proration_charge', `Remaining time on ${newPlan.name}`, 1, proratedNewCents, changeAtMs, sub.currentPeriodEndMs),
    ];
    return this.finalizeInvoiceAndCharge(updatedSub, lines, changeAtMs, `plan-${updatedSub.version}`);
  }

  updateSeats(subscriptionId: string, nextSeatCount: number, changeAtMs: number): BillingOperationOutcome {
    if (nextSeatCount < 1) throw new Error('Seat count must be at least 1');
    const sub = this.getActiveSubOrThrow(subscriptionId);
    if (sub.seatCount === nextSeatCount) {
      return { subscription: sub, invoice: null, paymentAttempted: false, paymentSucceeded: true };
    }

    const plan = this.catalog.getOrThrow(sub.planId);
    const ratio = computeRemainingRatio(changeAtMs, sub.currentPeriodStartMs, sub.currentPeriodEndMs);
    const seatDelta = Math.max(0, nextSeatCount - plan.includedSeats) - Math.max(0, sub.seatCount - plan.includedSeats);
    const proratedDeltaCents = roundCents(seatDelta * plan.perSeatPriceCents * ratio);
    const updatedSub: SubscriptionRecord = { ...sub, seatCount: nextSeatCount, version: sub.version + 1 };

    if (proratedDeltaCents === 0) {
      this.subscriptions.set(updatedSub.subscriptionId, updatedSub);
      return { subscription: updatedSub, invoice: null, paymentAttempted: false, paymentSucceeded: true };
    }

    const kind: LineItemKind = seatDelta > 0 ? 'proration_charge' : 'proration_credit';
    const line = this.invoiceBuilder.createLine(kind, `Seat adjustment (${sub.seatCount} -> ${nextSeatCount})`, 1, proratedDeltaCents, changeAtMs, sub.currentPeriodEndMs);
    return this.finalizeInvoiceAndCharge(updatedSub, [line], changeAtMs, `seats-${updatedSub.version}`);
  }

  renewPeriod(subscriptionId: string, nowMs: number): BillingOperationOutcome {
    const sub = this.getActiveSubOrThrow(subscriptionId);
    const plan = this.catalog.getOrThrow(sub.planId);
    const nextStartMs = sub.currentPeriodEndMs;
    const nextEndMs = computeNextPeriodEnd(nextStartMs, plan.interval);
    const renewedSub: SubscriptionRecord = {
      ...sub,
      status: 'active',
      trialEndMs: null,
      currentPeriodStartMs: nextStartMs,
      currentPeriodEndMs: nextEndMs,
      version: sub.version + 1,
    };
    const lines = this.buildPlanPeriodLines(plan, renewedSub.seatCount, nextStartMs, nextEndMs);
    return this.finalizeInvoiceAndCharge(renewedSub, lines, nowMs, `renew-${renewedSub.version}`);
  }

  processDunningTick(subscriptionId: string, nowMs: number): BillingOperationOutcome {
    const sub = this.getSubscriptionOrThrow(subscriptionId);
    if (sub.status !== 'past_due' || !this.dunningScheduler.isRetryDue(sub.dunning, nowMs)) {
      return { subscription: sub, invoice: null, paymentAttempted: false, paymentSucceeded: false };
    }

    const openInvoice = this.findLatestOpenInvoice(subscriptionId);
    if (!openInvoice) {
      const recoveredSub: SubscriptionRecord = {
        ...sub,
        status: 'active',
        dunning: this.dunningScheduler.recordSuccess(sub.dunning, nowMs),
        version: sub.version + 1,
      };
      this.subscriptions.set(subscriptionId, recoveredSub);
      return { subscription: recoveredSub, invoice: null, paymentAttempted: false, paymentSucceeded: true };
    }

    const attemptNumber = sub.dunning.attemptCount + 1;
    const payment = this.gateway.charge(sub.accountId, openInvoice.totalDueCents, openInvoice.currency, `${openInvoice.invoiceId}-retry-${attemptNumber}`);
    if (payment.succeeded) {
      openInvoice.status = 'paid';
      openInvoice.paidAtMs = nowMs;
      const recoveredSub: SubscriptionRecord = {
        ...sub,
        status: 'active',
        dunning: this.dunningScheduler.recordSuccess(sub.dunning, nowMs),
        version: sub.version + 1,
      };
      this.subscriptions.set(subscriptionId, recoveredSub);
      return { subscription: recoveredSub, invoice: openInvoice, paymentAttempted: true, paymentSucceeded: true };
    }

    const nextDunning = this.dunningScheduler.recordFailure(sub.dunning, nowMs, payment.failureCode ?? 'PAYMENT_DECLINED');
    if (nextDunning.exhausted) openInvoice.status = 'uncollectible';
    const nextStatus: SubscriptionStatus = this.dunningScheduler.shouldCancel(nextDunning) ? 'canceled' : nextDunning.exhausted ? 'unpaid' : 'past_due';
    const updatedSub: SubscriptionRecord = { ...sub, status: nextStatus, dunning: nextDunning, version: sub.version + 1 };
    this.subscriptions.set(subscriptionId, updatedSub);
    return { subscription: updatedSub, invoice: openInvoice, paymentAttempted: true, paymentSucceeded: false };
  }

  getSubscription(subscriptionId: string): SubscriptionRecord | undefined { return this.subscriptions.get(subscriptionId); }
  getInvoices(subscriptionId: string): readonly InvoiceRecord[] { return this.invoicesBySub.get(subscriptionId) ?? []; }

  private buildPlanPeriodLines(plan: PlanDefinition, seatCount: number, periodStartMs: number, periodEndMs: number): InvoiceLineItem[] {
    const charges = calculatePlanChargeCents(plan, seatCount);
    const lines = [this.invoiceBuilder.createLine('base_plan', `${plan.name} (${plan.interval})`, 1, charges.baseCents, periodStartMs, periodEndMs)];
    if (charges.billableSeats > 0) {
      lines.push(this.invoiceBuilder.createLine('seat_charge', `Additional seats (${charges.billableSeats})`, charges.billableSeats, plan.perSeatPriceCents, periodStartMs, periodEndMs));
    }
    return lines;
  }

  private finalizeInvoiceAndCharge(sub: SubscriptionRecord, lines: InvoiceLineItem[], nowMs: number, idempotencySuffix: string): BillingOperationOutcome {
    const coupon = this.coupons.resolveActive(sub.couponId, nowMs);
    const built = this.invoiceBuilder.buildFromLines({
      subscriptionId: sub.subscriptionId,
      accountId: sub.accountId,
      currency: sub.currency,
      issuedAtMs: nowMs,
      dueAtMs: nowMs,
      lines,
      coupon,
      taxRateBps: this.taxRateBps,
      availableCreditCents: sub.creditBalanceCents,
    });
    const invoice = built.invoice;
    this.appendInvoice(sub.subscriptionId, invoice);

    if (invoice.totalDueCents === 0) {
      const savedSub: SubscriptionRecord = { ...sub, creditBalanceCents: built.remainingCreditCents };
      this.subscriptions.set(savedSub.subscriptionId, savedSub);
      return { subscription: savedSub, invoice, paymentAttempted: false, paymentSucceeded: true };
    }

    const payment = this.gateway.charge(sub.accountId, invoice.totalDueCents, invoice.currency, `${sub.subscriptionId}-${idempotencySuffix}`);
    if (payment.succeeded) {
      invoice.status = 'paid';
      invoice.paidAtMs = nowMs;
      const savedSub: SubscriptionRecord = {
        ...sub,
        status: 'active',
        creditBalanceCents: built.remainingCreditCents,
        dunning: sub.dunning.attemptCount > 0 ? this.dunningScheduler.recordSuccess(sub.dunning, nowMs) : sub.dunning,
      };
      this.subscriptions.set(savedSub.subscriptionId, savedSub);
      return { subscription: savedSub, invoice, paymentAttempted: true, paymentSucceeded: true };
    }

    const nextDunning = this.dunningScheduler.recordFailure(sub.dunning, nowMs, payment.failureCode ?? 'PAYMENT_DECLINED');
    const savedSub: SubscriptionRecord = { ...sub, status: 'past_due', creditBalanceCents: built.remainingCreditCents, dunning: nextDunning };
    this.subscriptions.set(savedSub.subscriptionId, savedSub);
    return { subscription: savedSub, invoice, paymentAttempted: true, paymentSucceeded: false };
  }

  private getSubscriptionOrThrow(subscriptionId: string): SubscriptionRecord {
    const sub = this.subscriptions.get(subscriptionId);
    if (!sub) throw new Error(`Unknown subscription: ${subscriptionId}`);
    return sub;
  }

  private getActiveSubOrThrow(subscriptionId: string): SubscriptionRecord {
    const sub = this.getSubscriptionOrThrow(subscriptionId);
    if (sub.status === 'canceled' || sub.status === 'unpaid') throw new Error(`Subscription ${subscriptionId} is ${sub.status}`);
    return sub;
  }

  private appendInvoice(subscriptionId: string, invoice: InvoiceRecord): void {
    const list = this.invoicesBySub.get(subscriptionId) ?? [];
    list.push(invoice);
    this.invoicesBySub.set(subscriptionId, list);
  }

  private findLatestOpenInvoice(subscriptionId: string): InvoiceRecord | undefined {
    const list = this.invoicesBySub.get(subscriptionId) ?? [];
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (list[i].status === 'open') return list[i];
    }
    return undefined;
  }
}
