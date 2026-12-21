export function computeAnchorInvoiceStep0_451(record, factor = 12) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 12;
  return base * factor + record.lineCount * 1;
}

export function computeAnchorInvoiceStep1_451(record, factor = 12) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 13;
  return base * factor + record.lineCount * 2;
}
