export function generateInvoiceDoc(items, custId, region, exempt, shipMethod, extraWeight, credits, currency, invNum, issueDate, memo) {
  if (!items || items.length === 0) {
    throw new Error('Order must contain at least one line item');
  }
  const curr = currency || 'USD';
  const reg = region || 'US-CA';
  let sym = '$';
  if (curr === 'CAD') sym = 'CA$';
  else if (curr === 'EUR') sym = '€';
  else if (curr === 'GBP') sym = '£';
  else if (curr !== 'USD') sym = curr + ' ';

  const lines = [];
  let subtotal = 0;
  let itemsTax = 0;
  let weightSum = extraWeight || 0;

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const qty = it.quantity > 0 ? Number(it.quantity) : 0;
    const price = it.unitPrice > 0 ? Number(it.unitPrice) : 0;
    const lineSub = Math.round(((qty * price) + Number.EPSILON) * 100) / 100;
    let rate = 0;
    if (!exempt) {
      const cat = it.taxCategory || 'standard';
      if (reg === 'US-CA') {
        rate = cat === 'reduced' ? 0.025 : cat === 'exempt' ? 0 : 0.0825;
      } else if (reg === 'US-NY') {
        rate = cat === 'reduced' ? 0.04 : cat === 'exempt' ? 0 : 0.08875;
      } else if (reg === 'US-TX') {
        rate = cat === 'reduced' ? 0.02 : cat === 'exempt' ? 0 : 0.0625;
      } else if (reg === 'US-OR') {
        rate = 0;
      } else if (reg === 'CA-ON') {
        rate = cat === 'reduced' ? 0.05 : cat === 'exempt' ? 0 : 0.13;
      } else if (reg === 'EU-DE') {
        rate = cat === 'reduced' ? 0.07 : cat === 'exempt' ? 0 : 0.19;
      } else if (reg === 'UK') {
        rate = cat === 'reduced' ? 0.05 : cat === 'exempt' ? 0 : 0.2;
      } else {
        rate = cat === 'reduced' ? 0.02 : cat === 'exempt' ? 0 : 0.05;
      }
    }
    const lineTax = Math.round(((lineSub * rate) + Number.EPSILON) * 100) / 100;
    const lineTot = Math.round(((lineSub + lineTax) + Number.EPSILON) * 100) / 100;
    subtotal = Math.round(((subtotal + lineSub) + Number.EPSILON) * 100) / 100;
    itemsTax = Math.round(((itemsTax + lineTax) + Number.EPSILON) * 100) / 100;
    weightSum += (Number(it.weightKg) || 0) * qty;
    lines.push({
      sku: it.sku || 'UNKNOWN',
      description: it.description || 'Item',
      quantity: qty,
      unitPrice: Math.round((price + Number.EPSILON) * 100) / 100,
      lineSubtotal: lineSub,
      taxRate: rate,
      taxAmount: lineTax,
      lineTotal: lineTot,
    });
  }

  let shipSub = 0;
  if (shipMethod === 'expedited') {
    shipSub = Math.round(((18.0 + Math.max(0, weightSum) * 2.5) + Number.EPSILON) * 100) / 100;
  } else if (shipMethod === 'overnight') {
    shipSub = Math.round(((32.0 + Math.max(0, weightSum) * 4.0) + Number.EPSILON) * 100) / 100;
  } else {
    if (subtotal < 120) {
      shipSub = Math.round(((8.5 + Math.max(0, weightSum) * 1.2) + Number.EPSILON) * 100) / 100;
    }
  }

  let shipRate = 0;
  if (!exempt) {
    if (reg === 'US-CA') shipRate = 0.0825;
    else if (reg === 'US-NY') shipRate = 0.08875;
    else if (reg === 'US-TX') shipRate = 0.0625;
    else if (reg === 'US-OR') shipRate = 0;
    else if (reg === 'CA-ON') shipRate = 0.13;
    else if (reg === 'EU-DE') shipRate = 0.19;
    else if (reg === 'UK') shipRate = 0.2;
    else shipRate = 0.05;
  }
  const shipTax = Math.round(((shipSub * shipRate) + Number.EPSILON) * 100) / 100;
  const taxTotal = Math.round(((itemsTax + shipTax) + Number.EPSILON) * 100) / 100;
  const grossTotal = Math.round(((subtotal + shipSub + taxTotal) + Number.EPSILON) * 100) / 100;

  let remainingDue = grossTotal;
  let totalCredited = 0;
  const appliedCredits = [];
  if (Array.isArray(credits)) {
    for (let c = 0; c < credits.length; c++) {
      if (remainingDue <= 0) break;
      const bal = Number(credits[c].amount) || 0;
      if (bal > 0) {
        const used = Math.round((Math.min(remainingDue, bal) + Number.EPSILON) * 100) / 100;
        remainingDue = Math.round(((remainingDue - used) + Number.EPSILON) * 100) / 100;
        totalCredited = Math.round(((totalCredited + used) + Number.EPSILON) * 100) / 100;
        appliedCredits.push({ id: credits[c].id, applied: used, unused: Math.round(((bal - used) + Number.EPSILON) * 100) / 100 });
      }
    }
  }

  const num = invNum || 'INV-' + Date.now();
  const dt = issueDate || new Date().toISOString().slice(0, 10);
  let text = 'Invoice #' + num + ' | Customer: ' + (custId || 'GUEST') + ' | Region: ' + reg + ' | Issue Date: ' + dt + '\n';
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    text += '  - ' + l.sku + ' (' + l.description + ') x' + l.quantity + ': ' + sym + l.lineSubtotal.toFixed(2) + ' + tax ' + sym + l.taxAmount.toFixed(2) + '\n';
  }
  text += '---\n';
  text += 'Subtotal: ' + sym + subtotal.toFixed(2) + '\n';
  text += 'Shipping: ' + sym + shipSub.toFixed(2) + '\n';
  text += 'Tax Total: ' + sym + taxTotal.toFixed(2) + '\n';
  text += 'Credits Applied: -' + sym + totalCredited.toFixed(2) + '\n';
  text += 'Amount Due: ' + sym + remainingDue.toFixed(2);
  if (memo) text += '\nMemo: ' + memo;

  return {
    invoiceNumber: num,
    issueDate: dt,
    regionCode: reg,
    currency: curr,
    lines,
    appliedCredits,
    totals: { subtotal, shippingSubtotal: shipSub, taxTotal, grossTotal, totalCredited, amountDue: remainingDue },
    summaryText: text,
  };
}
