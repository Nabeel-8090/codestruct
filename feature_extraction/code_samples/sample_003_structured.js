const TAX_RATE_TABLE = {
  'US-CA': { standard: 0.0825, reduced: 0.025, exempt: 0 },
  'US-NY': { standard: 0.08875, reduced: 0.04, exempt: 0 },
  'US-TX': { standard: 0.0625, reduced: 0.02, exempt: 0 },
  'US-OR': { standard: 0, reduced: 0, exempt: 0 },
  'CA-ON': { standard: 0.13, reduced: 0.05, exempt: 0 },
  'EU-DE': { standard: 0.19, reduced: 0.07, exempt: 0 },
  UK: { standard: 0.2, reduced: 0.05, exempt: 0 },
};

const SHIPPING_PROFILES = {
  standard: { baseFee: 8.5, perKg: 1.2, freeThreshold: 120 },
  expedited: { baseFee: 18.0, perKg: 2.5, freeThreshold: null },
  overnight: { baseFee: 32.0, perKg: 4.0, freeThreshold: null },
};

const CURRENCY_SYMBOLS = { USD: '$', CAD: 'CA$', EUR: '€', GBP: '£' };

function roundMoney(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function formatMoney(amount, currency = 'USD') {
  const symbol = CURRENCY_SYMBOLS[currency] || `${currency} `;
  return `${symbol}${roundMoney(amount).toFixed(2)}`;
}

function resolveTaxRate(regionCode, taxCategory = 'standard', isTaxExempt = false) {
  if (isTaxExempt) {
    return 0;
  }
  const regionRates = TAX_RATE_TABLE[regionCode] || { standard: 0.05, reduced: 0.02, exempt: 0 };
  return regionRates[taxCategory] ?? regionRates.standard;
}

function buildInvoiceLine(item, regionCode, isTaxExempt) {
  const quantity = Math.max(0, Number(item.quantity) || 0);
  const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
  const lineSubtotal = roundMoney(quantity * unitPrice);
  const taxRate = resolveTaxRate(regionCode, item.taxCategory, isTaxExempt);
  const taxAmount = roundMoney(lineSubtotal * taxRate);

  return {
    sku: item.sku || 'UNKNOWN',
    description: item.description || 'Item',
    quantity,
    unitPrice: roundMoney(unitPrice),
    lineSubtotal,
    taxRate,
    taxAmount,
    lineTotal: roundMoney(lineSubtotal + taxAmount),
  };
}

function calculateShipping(itemsSubtotal, totalWeightKg, method = 'standard', regionCode, isTaxExempt) {
  const profile = SHIPPING_PROFILES[method] || SHIPPING_PROFILES.standard;
  const qualifiesFree = profile.freeThreshold !== null && itemsSubtotal >= profile.freeThreshold;
  const shippingSubtotal = qualifiesFree ? 0 : roundMoney(profile.baseFee + Math.max(0, totalWeightKg) * profile.perKg);
  const shippingTaxRate = resolveTaxRate(regionCode, 'standard', isTaxExempt);
  const shippingTax = roundMoney(shippingSubtotal * shippingTaxRate);
  return { shippingSubtotal, shippingTax };
}

function applyAccountCredits(grossTotal, availableCredits = []) {
  let remainingDue = roundMoney(grossTotal);
  const appliedCredits = [];

  for (const credit of availableCredits) {
    if (remainingDue <= 0) break;
    const balance = Math.max(0, Number(credit.amount) || 0);
    if (balance === 0) continue;

    const applied = roundMoney(Math.min(remainingDue, balance));
    remainingDue = roundMoney(remainingDue - applied);
    appliedCredits.push({ id: credit.id, applied, unused: roundMoney(balance - applied) });
  }

  const totalCredited = roundMoney(appliedCredits.reduce((acc, entry) => acc + entry.applied, 0));
  return { totalCredited, appliedCredits, amountDue: remainingDue };
}

function formatInvoiceSummary(invoice) {
  const { invoiceNumber, currency, lines, totals } = invoice;
  const header = `Invoice #${invoiceNumber} | Region: ${invoice.regionCode} | Issue Date: ${invoice.issueDate}`;
  const itemRows = lines.map(
    (line) =>
      `  - ${line.sku} (${line.description}) x${line.quantity}: ${formatMoney(line.lineSubtotal, currency)} + tax ${formatMoney(line.taxAmount, currency)}`,
  );
  const footer = [
    `Subtotal: ${formatMoney(totals.subtotal, currency)}`,
    `Shipping: ${formatMoney(totals.shippingSubtotal, currency)}`,
    `Tax Total: ${formatMoney(totals.taxTotal, currency)}`,
    `Credits Applied: -${formatMoney(totals.totalCredited, currency)}`,
    `Amount Due: ${formatMoney(totals.amountDue, currency)}`,
  ];
  return [header, ...itemRows, '---', ...footer].join('\n');
}

export function buildInvoice(order) {
  if (!order || !Array.isArray(order.items) || order.items.length === 0) {
    throw new Error('Order must contain at least one line item');
  }

  const currency = order.currency || 'USD';
  const regionCode = order.regionCode || 'US-CA';
  const isTaxExempt = Boolean(order.isTaxExempt);

  const lines = order.items.map((item) => buildInvoiceLine(item, regionCode, isTaxExempt));
  const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.lineSubtotal, 0));
  const itemsTax = roundMoney(lines.reduce((sum, line) => sum + line.taxAmount, 0));
  const totalWeightKg = order.items.reduce((sum, item) => sum + (Number(item.weightKg) || 0) * (Number(item.quantity) || 0), 0);

  const { shippingSubtotal, shippingTax } = calculateShipping(
    subtotal,
    totalWeightKg,
    order.shippingMethod,
    regionCode,
    isTaxExempt,
  );

  const taxTotal = roundMoney(itemsTax + shippingTax);
  const grossTotal = roundMoney(subtotal + shippingSubtotal + taxTotal);
  const creditSummary = applyAccountCredits(grossTotal, order.credits);

  const invoice = {
    invoiceNumber: order.invoiceNumber || `INV-${Date.now()}`,
    issueDate: order.issueDate || new Date().toISOString().slice(0, 10),
    regionCode,
    currency,
    lines,
    appliedCredits: creditSummary.appliedCredits,
    totals: {
      subtotal,
      shippingSubtotal,
      taxTotal,
      grossTotal,
      totalCredited: creditSummary.totalCredited,
      amountDue: creditSummary.amountDue,
    },
  };

  return { ...invoice, summaryText: formatInvoiceSummary(invoice) };
}
