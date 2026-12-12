const DISPUTE_TRANSITIONS = {
  open: new Set(['under_review', 'won', 'lost', 'withdrawn']),
  under_review: new Set(['won', 'lost', 'withdrawn']),
  won: new Set([]),
  lost: new Set([]),
  withdrawn: new Set([])
};

function roundCents(amount) {
  return Math.round(amount);
}

function createLedgerEntry(account, direction, amountCents, referenceId, memo) {
  return {
    account,
    direction,
    amountCents: roundCents(amountCents),
    referenceId,
    memo
  };
}

function verifyBalanced(entries) {
  let debitTotal = 0;
  let creditTotal = 0;
  for (const entry of entries) {
    if (entry.direction === 'debit') debitTotal += entry.amountCents;
    else if (entry.direction === 'credit') creditTotal += entry.amountCents;
  }
  if (debitTotal !== creditTotal) {
    throw new Error(`Unbalanced ledger entries: debit=${debitTotal}, credit=${creditTotal}`);
  }
}

export function calculateRefundableBalance(charge) {
  const settledRefunds = (charge.refunds || [])
    .filter((r) => r.status !== 'failed' && r.status !== 'canceled')
    .reduce((sum, r) => sum + r.amountCents, 0);
  const activeChargebacks = (charge.disputes || [])
    .filter((d) => d.status === 'open' || d.status === 'under_review' || d.status === 'lost')
    .reduce((sum, d) => sum + d.amountCents, 0);
  return Math.max(0, charge.capturedCents - settledRefunds - activeChargebacks);
}

export function computeProportionalFeeReversal(charge, refundAmountCents) {
  if (!charge.capturedCents || !charge.processingFeeCents) return 0;
  const ratio = refundAmountCents / charge.capturedCents;
  const rawReversal = roundCents(charge.processingFeeCents * ratio);
  const alreadyReversed = (charge.refunds || [])
    .reduce((sum, r) => sum + (r.feeReversedCents || 0), 0);
  return Math.min(rawReversal, Math.max(0, charge.processingFeeCents - alreadyReversed));
}

export class RefundLedgerProcessor {
  constructor(disputeFeeCents = 1500) {
    this.disputeFeeCents = disputeFeeCents;
  }

  processRefund(charge, request) {
    const refundable = calculateRefundableBalance(charge);
    if (request.amountCents <= 0 || request.amountCents > refundable) {
      throw new Error(`Invalid refund amount ${request.amountCents}; available=${refundable}`);
    }
    const feeReversal = request.reverseFee
      ? computeProportionalFeeReversal(charge, request.amountCents)
      : 0;
    const merchantNetDebit = request.amountCents - feeReversal;
    const entries = [
      createLedgerEntry('merchant_payable', 'debit', merchantNetDebit, request.refundId, 'Refund principal net'),
      createLedgerEntry('processor_fee_receivable', 'debit', feeReversal, request.refundId, 'Fee reversal'),
      createLedgerEntry('customer_clearing', 'credit', request.amountCents, request.refundId, 'Customer refund')
    ].filter((e) => e.amountCents > 0);
    verifyBalanced(entries);
    return {
      refundId: request.refundId,
      amountCents: request.amountCents,
      feeReversedCents: feeReversal,
      remainingRefundableCents: refundable - request.amountCents,
      entries
    };
  }

  applyPartialChargeback(charge, dispute, nextStatus) {
    const allowed = DISPUTE_TRANSITIONS[dispute.status];
    if (!allowed || !allowed.has(nextStatus)) {
      throw new Error(`Invalid dispute transition from ${dispute.status} to ${nextStatus}`);
    }
    const entries = [];
    if (nextStatus === 'lost') {
      entries.push(
        createLedgerEntry('merchant_payable', 'debit', dispute.amountCents, dispute.disputeId, 'Lost dispute principal'),
        createLedgerEntry('merchant_payable', 'debit', this.disputeFeeCents, dispute.disputeId, 'Dispute network fee'),
        createLedgerEntry('card_network_clearing', 'credit', dispute.amountCents, dispute.disputeId, 'Issuer settlement'),
        createLedgerEntry('dispute_fee_income', 'credit', this.disputeFeeCents, dispute.disputeId, 'Fee assessment')
      );
    } else if (nextStatus === 'won' && dispute.heldCents > 0) {
      entries.push(
        createLedgerEntry('reserve_hold', 'debit', dispute.heldCents, dispute.disputeId, 'Release dispute reserve'),
        createLedgerEntry('merchant_payable', 'credit', dispute.heldCents, dispute.disputeId, 'Restore merchant balance')
      );
    }
    verifyBalanced(entries);
    return {
      disputeId: dispute.disputeId,
      previousStatus: dispute.status,
      status: nextStatus,
      entries,
      refundableAfterCents: calculateRefundableBalance({
        ...charge,
        disputes: [...(charge.disputes || []).filter((d) => d.disputeId !== dispute.disputeId), { ...dispute, status: nextStatus }]
      })
    };
  }
}
