const CURRENCY_PRECISION = 100;

function roundCurrency(amount) {
  return Math.round((amount + Number.EPSILON) * CURRENCY_PRECISION) / CURRENCY_PRECISION;
}

function isCouponExpired(coupon, referenceDate) {
  if (!coupon.expiresAt) {
    return false;
  }
  const expiryTime = new Date(coupon.expiresAt).getTime();
  return Number.isNaN(expiryTime) || referenceDate.getTime() > expiryTime;
}

function calculateEligibleSubtotal(items, excludedCategories = []) {
  const excludedSet = new Set(excludedCategories.map((cat) => cat.toLowerCase()));
  return items.reduce((sum, item) => {
    const category = (item.category || '').toLowerCase();
    if (excludedSet.has(category)) {
      return sum;
    }
    const lineTotal = Math.max(0, item.unitPrice) * Math.max(0, item.quantity);
    return sum + lineTotal;
  }, 0);
}

function resolveTieredRate(tiers, subtotal) {
  const sorted = [...tiers].sort((a, b) => b.minSpend - a.minSpend);
  const matched = sorted.find((tier) => subtotal >= tier.minSpend);
  return matched ? matched.rate : 0;
}

function computeRawDiscount(coupon, eligibleSubtotal) {
  if (coupon.type === 'percentage') {
    return eligibleSubtotal * (coupon.value / 100);
  }
  if (coupon.type === 'fixed') {
    return coupon.value;
  }
  if (coupon.type === 'tiered' && Array.isArray(coupon.tiers)) {
    const rate = resolveTieredRate(coupon.tiers, eligibleSubtotal);
    return eligibleSubtotal * (rate / 100);
  }
  return 0;
}

export function applyCouponToOrder(items, coupon, referenceDate = new Date()) {
  if (!Array.isArray(items) || !coupon) {
    return { valid: false, reason: 'missing_input', discount: 0, finalTotal: 0 };
  }
  if (isCouponExpired(coupon, referenceDate)) {
    return { valid: false, reason: 'coupon_expired', discount: 0, finalTotal: 0 };
  }

  const orderSubtotal = calculateEligibleSubtotal(items, []);
  const eligibleSubtotal = calculateEligibleSubtotal(items, coupon.excludedCategories);
  const minSpend = coupon.minSpend || 0;

  if (eligibleSubtotal < minSpend) {
    return { valid: false, reason: 'minimum_spend_not_met', discount: 0, finalTotal: roundCurrency(orderSubtotal) };
  }

  const rawDiscount = computeRawDiscount(coupon, eligibleSubtotal);
  const capped = coupon.maxDiscount ? Math.min(rawDiscount, coupon.maxDiscount) : rawDiscount;
  const discount = roundCurrency(Math.min(capped, eligibleSubtotal));

  return {
    valid: true,
    reason: null,
    discount,
    finalTotal: roundCurrency(orderSubtotal - discount),
  };
}
