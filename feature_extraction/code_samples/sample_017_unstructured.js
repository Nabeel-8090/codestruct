export function handlePaymentAdjustment(charge, actionType, payload, feeConfig, ledgerSink, auditLog) {
  const results = { entries: [], errors: [], updatedState: null };
  let totalRefunded = 0;
  if (charge && Array.isArray(charge.refunds)) {
    for (let i = 0; i < charge.refunds.length; i++) {
      if (charge.refunds[i].status !== 'failed' && charge.refunds[i].status !== 'canceled') {
        totalRefunded += charge.refunds[i].amountCents;
      }
    }
  }
  let lockedDisputes = 0;
  if (charge && Array.isArray(charge.disputes)) {
    for (let j = 0; j < charge.disputes.length; j++) {
      const st = charge.disputes[j].status;
      if (st === 'open' || st === 'under_review' || st === 'lost') {
        lockedDisputes += charge.disputes[j].amountCents;
      }
    }
  }
  const avail = Math.max(0, (charge ? charge.capturedCents : 0) - totalRefunded - lockedDisputes);

  if (actionType === 'refund') {
    if (!payload || payload.amountCents <= 0 || payload.amountCents > avail) {
      results.errors.push('Refund exceeds refundable balance of ' + avail);
      return results;
    }
    let feeRev = 0;
    if (payload.reverseFee && charge.capturedCents > 0 && charge.processingFeeCents > 0) {
      const calc = Math.round(charge.processingFeeCents * (payload.amountCents / charge.capturedCents));
      let prevRev = 0;
      for (let k = 0; k < (charge.refunds || []).length; k++) {
        prevRev += charge.refunds[k].feeReversedCents || 0;
      }
      const maxFee = Math.max(0, charge.processingFeeCents - prevRev);
      feeRev = calc > maxFee ? maxFee : calc;
    }
    const netDebit = payload.amountCents - feeRev;
    if (netDebit > 0) {
      results.entries.push({ account: 'merchant_payable', direction: 'debit', amountCents: Math.round(netDebit), referenceId: payload.refundId });
    }
    if (feeRev > 0) {
      results.entries.push({ account: 'processor_fee_receivable', direction: 'debit', amountCents: Math.round(feeRev), referenceId: payload.refundId });
    }
    results.entries.push({ account: 'customer_clearing', direction: 'credit', amountCents: Math.round(payload.amountCents), referenceId: payload.refundId });
    let dSum = 0;
    let cSum = 0;
    for (let e = 0; e < results.entries.length; e++) {
      if (results.entries[e].direction === 'debit') dSum += results.entries[e].amountCents;
      else cSum += results.entries[e].amountCents;
    }
    if (dSum !== cSum) {
      throw new Error('Ledger mismatch ' + dSum + ' vs ' + cSum);
    }
    if (ledgerSink) ledgerSink.push(...results.entries);
    if (auditLog) auditLog.push({ kind: 'refund', id: payload.refundId, remaining: avail - payload.amountCents });
    results.updatedState = { refundId: payload.refundId, remainingRefundableCents: avail - payload.amountCents, feeReversedCents: feeRev };
  } else if (actionType === 'dispute_update') {
    const d = payload.dispute;
    const next = payload.nextStatus;
    if (d.status === 'won' || d.status === 'lost' || d.status === 'withdrawn') {
      results.errors.push('Terminal dispute status: ' + d.status);
      return results;
    }
    if (d.status === 'under_review' && next === 'open') {
      results.errors.push('Cannot revert under_review to open');
      return results;
    }
    const networkFee = feeConfig && feeConfig.disputeFeeCents ? feeConfig.disputeFeeCents : 1500;
    if (next === 'lost') {
      results.entries.push({ account: 'merchant_payable', direction: 'debit', amountCents: Math.round(d.amountCents), referenceId: d.disputeId });
      results.entries.push({ account: 'merchant_payable', direction: 'debit', amountCents: Math.round(networkFee), referenceId: d.disputeId });
      results.entries.push({ account: 'card_network_clearing', direction: 'credit', amountCents: Math.round(d.amountCents), referenceId: d.disputeId });
      results.entries.push({ account: 'dispute_fee_income', direction: 'credit', amountCents: Math.round(networkFee), referenceId: d.disputeId });
    } else if (next === 'won') {
      if (d.heldCents > 0) {
        results.entries.push({ account: 'reserve_hold', direction: 'debit', amountCents: Math.round(d.heldCents), referenceId: d.disputeId });
        results.entries.push({ account: 'merchant_payable', direction: 'credit', amountCents: Math.round(d.heldCents), referenceId: d.disputeId });
      }
    }
    let deb = 0;
    let cred = 0;
    for (let x = 0; x < results.entries.length; x++) {
      if (results.entries[x].direction === 'debit') deb += results.entries[x].amountCents;
      else cred += results.entries[x].amountCents;
    }
    if (deb !== cred) throw new Error('Dispute ledger mismatch');
    if (ledgerSink) ledgerSink.push(...results.entries);
    if (auditLog) auditLog.push({ kind: 'dispute', id: d.disputeId, status: next });
    let recomputedLocked = 0;
    for (let j = 0; j < (charge.disputes || []).length; j++) {
      const item = charge.disputes[j];
      const effStatus = item.disputeId === d.disputeId ? next : item.status;
      if (effStatus === 'open' || effStatus === 'under_review' || effStatus === 'lost') {
        recomputedLocked += item.amountCents;
      }
    }
    results.updatedState = {
      disputeId: d.disputeId,
      status: next,
      refundableAfterCents: Math.max(0, charge.capturedCents - totalRefunded - recomputedLocked)
    };
  }
  return results;
}
