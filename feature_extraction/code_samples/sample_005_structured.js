const TAX_RATES = {
  'US-CA': { standard: 0.0825, reduced: 0.025, digital: 0, exempt: 0 },
  'US-NY': { standard: 0.08875, reduced: 0.04, digital: 0.08875, exempt: 0 },
  'US-TX': { standard: 0.0625, reduced: 0.02, digital: 0.0625, exempt: 0 },
  'US-OR': { standard: 0, reduced: 0, digital: 0, exempt: 0 },
  'CA-ON': { standard: 0.13, reduced: 0.05, digital: 0.13, exempt: 0 },
  'EU-DE': { standard: 0.19, reduced: 0.07, digital: 0.19, exempt: 0 },
  UK: { standard: 0.2, reduced: 0.05, digital: 0.2, exempt: 0 },
};

const SHIPPING_PROFILES = {
  standard: { baseRate: 7.99, perKg: 1.15, freeThreshold: 100, estimatedDays: 5 },
  expedited: { baseRate: 16.5, perKg: 2.25, freeThreshold: 250, estimatedDays: 2 },
  overnight: { baseRate: 29.99, perKg: 3.75, freeThreshold: null, estimatedDays: 1 },
  digital: { baseRate: 0, perKg: 0, freeThreshold: 0, estimatedDays: 0 },
};

const LOYALTY_TIERS = {
  bronze: { earnRatePerDollar: 1, pointValueUsd: 0.01, maxRedeemShare: 0.25 },
  silver: { earnRatePerDollar: 1.25, pointValueUsd: 0.01, maxRedeemShare: 0.35 },
  gold: { earnRatePerDollar: 1.5, pointValueUsd: 0.012, maxRedeemShare: 0.5 },
  platinum: { earnRatePerDollar: 2.0, pointValueUsd: 0.015, maxRedeemShare: 0.75 },
};

function roundCurrency(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function toPositiveInt(value) {
  const num = Math.floor(Number(value) || 0);
  return num > 0 ? num : 0;
}

function createOrderNumber(prefix = 'ORD') {
  const stamp = Date.now().toString(36).toUpperCase();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${stamp}-${suffix}`;
}

export class ShoppingCart {
  constructor(customer = {}, initialItems = []) {
    this.customer = {
      id: customer.id || 'guest',
      tier: LOYALTY_TIERS[customer.tier] ? customer.tier : 'bronze',
      loyaltyPoints: toPositiveInt(customer.loyaltyPoints),
      isTaxExempt: Boolean(customer.isTaxExempt),
    };
    this.items = new Map();
    this.promoCodes = new Set();
    this.shippingMethod = 'standard';
    this.shippingAddress = null;
    this.requestedLoyaltyPoints = 0;

    for (const item of initialItems) {
      this.addItem(item, item.quantity ?? 1);
    }
  }

  addItem(product, quantity = 1) {
    if (!product || !product.sku) {
      throw new Error('Product must have a valid sku');
    }
    const qty = toPositiveInt(quantity);
    if (qty === 0) return;

    const existing = this.items.get(product.sku);
    const maxStock = product.availableStock !== undefined ? toPositiveInt(product.availableStock) : Infinity;
    const nextQty = Math.min(maxStock, (existing ? existing.quantity : 0) + qty);

    if (nextQty <= 0) {
      throw new Error(`Insufficient stock for SKU ${product.sku}`);
    }

    this.items.set(product.sku, {
      sku: product.sku,
      name: product.name || product.sku,
      category: product.category || 'general',
      taxCategory: product.taxCategory || 'standard',
      unitPrice: roundCurrency(Math.max(0, Number(product.unitPrice) || 0)),
      weightKg: Math.max(0, Number(product.weightKg) || 0),
      isDigital: Boolean(product.isDigital),
      availableStock: maxStock,
      quantity: nextQty,
    });
  }

  updateItemQuantity(sku, quantity) {
    const existing = this.items.get(sku);
    if (!existing) return false;

    const nextQty = toPositiveInt(quantity);
    if (nextQty === 0) {
      this.items.delete(sku);
      return true;
    }

    if (nextQty > existing.availableStock) {
      throw new Error(`Requested quantity exceeds stock for SKU ${sku}`);
    }
    existing.quantity = nextQty;
    return true;
  }

  removeItem(sku) {
    return this.items.delete(sku);
  }

  applyPromoCode(code) {
    if (typeof code === 'string' && code.trim().length > 0) {
      this.promoCodes.add(code.trim().toUpperCase());
    }
  }

  removePromoCode(code) {
    if (typeof code === 'string') {
      this.promoCodes.delete(code.trim().toUpperCase());
    }
  }

  setShippingAddress(address) {
    this.shippingAddress = address ? { ...address } : null;
  }

  setShippingMethod(method) {
    if (!SHIPPING_PROFILES[method]) {
      throw new Error(`Unsupported shipping method: ${method}`);
    }
    this.shippingMethod = method;
  }

  setLoyaltyRedemption(points) {
    this.requestedLoyaltyPoints = toPositiveInt(points);
  }

  getItems() {
    return Array.from(this.items.values()).map((item) => ({ ...item }));
  }

  getSubtotal() {
    let total = 0;
    for (const item of this.items.values()) {
      total += item.unitPrice * item.quantity;
    }
    return roundCurrency(total);
  }
}

function evaluateBundleDeals(cartItems, bundleRules = []) {
  const remainingBySku = new Map(cartItems.map((item) => [item.sku, item.quantity]));
  const priceBySku = new Map(cartItems.map((item) => [item.sku, item.unitPrice]));
  const appliedBundles = [];
  let totalBundleDiscount = 0;

  for (const bundle of bundleRules) {
    if (!bundle || !Array.isArray(bundle.requirements) || bundle.requirements.length === 0) {
      continue;
    }

    let maxSets = Infinity;
    let setMerchandiseValue = 0;
    for (const req of bundle.requirements) {
      const avail = remainingBySku.get(req.sku) || 0;
      const reqQty = toPositiveInt(req.quantity);
      if (reqQty === 0) {
        maxSets = 0;
        break;
      }
      maxSets = Math.min(maxSets, Math.floor(avail / reqQty));
      setMerchandiseValue += (priceBySku.get(req.sku) || 0) * reqQty;
    }

    if (!Number.isFinite(maxSets) || maxSets <= 0) continue;
    const cappedSets = bundle.maxApplications ? Math.min(maxSets, bundle.maxApplications) : maxSets;
    if (cappedSets <= 0) continue;

    for (const req of bundle.requirements) {
      const prev = remainingBySku.get(req.sku) || 0;
      remainingBySku.set(req.sku, prev - cappedSets * req.quantity);
    }

    const discountPerSet =
      bundle.discountType === 'percentage'
        ? setMerchandiseValue * (bundle.discountValue / 100)
        : Math.min(setMerchandiseValue, Number(bundle.discountValue) || 0);

    const bundleDiscount = roundCurrency(discountPerSet * cappedSets);
    totalBundleDiscount = roundCurrency(totalBundleDiscount + bundleDiscount);
    appliedBundles.push({
      id: bundle.id,
      title: bundle.title || bundle.id,
      applications: cappedSets,
      discount: bundleDiscount,
    });
  }

  return { appliedBundles, totalBundleDiscount };
}

function computeEligiblePromoBase(cartItems, promo) {
  const excluded = new Set((promo.excludedCategories || []).map((c) => c.toLowerCase()));
  const included = promo.includedCategories
    ? new Set(promo.includedCategories.map((c) => c.toLowerCase()))
    : null;

  return cartItems.reduce((sum, item) => {
    const category = item.category.toLowerCase();
    if (excluded.has(category)) return sum;
    if (included && !included.has(category)) return sum;
    return sum + item.unitPrice * item.quantity;
  }, 0);
}

function evaluatePromoCodes(codes, promoCatalog, cartItems, subtotalAfterBundles, customerTier, referenceDate) {
  const appliedPromos = [];
  const rejectedPromos = [];
  let runningTotal = subtotalAfterBundles;
  let totalPromoDiscount = 0;
  let unlocksFreeShipping = false;
  let hasExclusiveApplied = false;

  for (const code of codes) {
    const promo = promoCatalog[code];
    if (!promo) {
      rejectedPromos.push({ code, reason: 'unknown_code' });
      continue;
    }
    if (promo.expiresAt && referenceDate.getTime() > new Date(promo.expiresAt).getTime()) {
      rejectedPromos.push({ code, reason: 'expired' });
      continue;
    }
    if (Array.isArray(promo.allowedTiers) && !promo.allowedTiers.includes(customerTier)) {
      rejectedPromos.push({ code, reason: 'tier_restricted' });
      continue;
    }
    if (hasExclusiveApplied || (!promo.stackable && appliedPromos.length > 0)) {
      rejectedPromos.push({ code, reason: 'not_stackable' });
      continue;
    }

    const eligibleBase = roundCurrency(Math.min(runningTotal, computeEligiblePromoBase(cartItems, promo)));
    if (eligibleBase < (promo.minSpend || 0)) {
      rejectedPromos.push({ code, reason: 'minimum_spend_not_met' });
      continue;
    }

    let rawDiscount = 0;
    if (promo.type === 'percentage') {
      rawDiscount = eligibleBase * (promo.value / 100);
    } else if (promo.type === 'fixed') {
      rawDiscount = promo.value;
    } else if (promo.type === 'free_shipping') {
      unlocksFreeShipping = true;
    }

    const capped = promo.maxDiscount ? Math.min(rawDiscount, promo.maxDiscount) : rawDiscount;
    const discount = roundCurrency(Math.min(capped, runningTotal));
    runningTotal = roundCurrency(runningTotal - discount);
    totalPromoDiscount = roundCurrency(totalPromoDiscount + discount);
    if (!promo.stackable) {
      hasExclusiveApplied = true;
    }

    appliedPromos.push({ code, type: promo.type, discount, unlocksFreeShipping: promo.type === 'free_shipping' });
  }

  return { appliedPromos, rejectedPromos, totalPromoDiscount, unlocksFreeShipping };
}

function calculateLoyaltyRedemption(payableAmount, requestedPoints, customer) {
  const tierConfig = LOYALTY_TIERS[customer.tier] || LOYALTY_TIERS.bronze;
  const maxRedeemValue = roundCurrency(payableAmount * tierConfig.maxRedeemShare);
  const maxPointsByValue = Math.floor(maxRedeemValue / tierConfig.pointValueUsd);
  const usablePoints = Math.min(requestedPoints, customer.loyaltyPoints, maxPointsByValue);
  const creditAmount = roundCurrency(usablePoints * tierConfig.pointValueUsd);

  return {
    pointsRedeemed: usablePoints,
    creditAmount,
    remainingBalance: customer.loyaltyPoints - usablePoints,
    pointValueUsd: tierConfig.pointValueUsd,
  };
}

function calculateEarnedLoyalty(netMerchandiseTotal, customerTier) {
  const tierConfig = LOYALTY_TIERS[customerTier] || LOYALTY_TIERS.bronze;
  return Math.floor(Math.max(0, netMerchandiseTotal) * tierConfig.earnRatePerDollar);
}

function calculateShippingSummary(cartItems, netMerchandiseTotal, method, freeShippingUnlocked) {
  const physicalItems = cartItems.filter((item) => !item.isDigital);
  if (physicalItems.length === 0) {
    return { method: 'digital', shippingFee: 0, estimatedDays: 0, freeShippingReason: 'digital_only' };
  }

  const profile = SHIPPING_PROFILES[method] || SHIPPING_PROFILES.standard;
  if (freeShippingUnlocked && method === 'standard') {
    return { method, shippingFee: 0, estimatedDays: profile.estimatedDays, freeShippingReason: 'promo_code' };
  }
  if (profile.freeThreshold !== null && netMerchandiseTotal >= profile.freeThreshold) {
    return { method, shippingFee: 0, estimatedDays: profile.estimatedDays, freeShippingReason: 'threshold_met' };
  }

  const physicalWeight = physicalItems.reduce((sum, item) => sum + item.weightKg * item.quantity, 0);
  const fee = roundCurrency(profile.baseRate + physicalWeight * profile.perKg);
  return { method, shippingFee: fee, estimatedDays: profile.estimatedDays, freeShippingReason: null };
}

function calculateTaxSummary(cartItems, subtotal, totalDiscounts, shippingFee, regionCode, isTaxExempt) {
  if (isTaxExempt) {
    return { itemsTax: 0, shippingTax: 0, totalTax: 0, regionCode };
  }

  const rates = TAX_RATES[regionCode] || { standard: 0.05, reduced: 0.02, digital: 0.05, exempt: 0 };
  const discountRatio = subtotal > 0 ? Math.max(0, (subtotal - totalDiscounts) / subtotal) : 1;

  let itemsTax = 0;
  for (const item of cartItems) {
    const taxableLineAmount = item.unitPrice * item.quantity * discountRatio;
    const category = item.isDigital ? 'digital' : item.taxCategory;
    const rate = rates[category] ?? rates.standard;
    itemsTax += taxableLineAmount * rate;
  }

  const roundedItemsTax = roundCurrency(itemsTax);
  const shippingTax = roundCurrency(shippingFee * rates.standard);
  return {
    itemsTax: roundedItemsTax,
    shippingTax,
    totalTax: roundCurrency(roundedItemsTax + shippingTax),
    regionCode,
  };
}

function validatePaymentDetails(payment, amountDue) {
  if (amountDue <= 0) {
    return { valid: true, reason: null };
  }
  if (!payment || !payment.method) {
    return { valid: false, reason: 'missing_payment_method' };
  }
  if (payment.method === 'card') {
    const digits = String(payment.cardNumber || '').replace(/\s+/g, '');
    if (digits.length < 12 || digits.length > 19) {
      return { valid: false, reason: 'invalid_card_number' };
    }
    if (!/^\d{3,4}$/.test(String(payment.cvv || ''))) {
      return { valid: false, reason: 'invalid_cvv' };
    }
    if (!payment.expYear || !payment.expMonth) {
      return { valid: false, reason: 'missing_card_expiry' };
    }
  } else if (payment.method === 'wallet' && !payment.walletToken) {
    return { valid: false, reason: 'missing_wallet_token' };
  }
  return { valid: true, reason: null };
}

function runPaymentPreAuth(payment, amountDue, currency, gateway) {
  const validation = validatePaymentDetails(payment, amountDue);
  if (!validation.valid) {
    return { authorized: false, status: 'validation_failed', reason: validation.reason, amountAuthorized: 0 };
  }
  if (amountDue <= 0) {
    return {
      authorized: true,
      status: 'zero_due_settled',
      authorizationId: createOrderNumber('AUTH'),
      amountAuthorized: 0,
      giftCardCharged: 0,
      primaryCharged: 0,
    };
  }

  const giftCardBalance = Math.max(0, Number(payment.giftCardBalance) || 0);
  const giftCardCharged = roundCurrency(Math.min(amountDue, giftCardBalance));
  const primaryCharge = roundCurrency(amountDue - giftCardCharged);

  if (gateway && typeof gateway.preAuthorize === 'function') {
    return gateway.preAuthorize({ payment, primaryCharge, giftCardCharged, currency });
  }

  if (primaryCharge > 10000 && payment.method === 'card' && !payment.highValueVerified) {
    return { authorized: false, status: 'declined', reason: 'high_value_verification_required', amountAuthorized: 0 };
  }

  return {
    authorized: true,
    status: 'pre_authorized',
    authorizationId: createOrderNumber('AUTH'),
    amountAuthorized: amountDue,
    giftCardCharged,
    primaryCharged: primaryCharge,
    currency,
  };
}

function validateShippingAddress(address, requiresPhysicalDelivery) {
  if (!requiresPhysicalDelivery) return true;
  return Boolean(address && address.line1 && address.city && address.regionCode && address.postalCode);
}

export class CheckoutPipeline {
  constructor({ bundleCatalog = [], promoCatalog = {}, gateway = null, currency = 'USD' } = {}) {
    this.bundleCatalog = bundleCatalog;
    this.promoCatalog = promoCatalog;
    this.gateway = gateway;
    this.currency = currency;
  }

  processCheckout(cart, paymentDetails, referenceDate = new Date()) {
    const items = cart.getItems();
    if (items.length === 0) {
      return { success: false, stage: 'cart_validation', reason: 'empty_cart' };
    }

    const requiresPhysical = items.some((item) => !item.isDigital);
    if (!validateShippingAddress(cart.shippingAddress, requiresPhysical)) {
      return { success: false, stage: 'shipping_validation', reason: 'incomplete_shipping_address' };
    }

    const subtotal = cart.getSubtotal();
    const bundleResult = evaluateBundleDeals(items, this.bundleCatalog);
    const afterBundles = roundCurrency(Math.max(0, subtotal - bundleResult.totalBundleDiscount));

    const promoResult = evaluatePromoCodes(
      Array.from(cart.promoCodes),
      this.promoCatalog,
      items,
      afterBundles,
      cart.customer.tier,
      referenceDate,
    );

    const totalDiscounts = roundCurrency(bundleResult.totalBundleDiscount + promoResult.totalPromoDiscount);
    const netMerchandise = roundCurrency(Math.max(0, subtotal - totalDiscounts));

    const loyaltyRedemption = calculateLoyaltyRedemption(
      netMerchandise,
      cart.requestedLoyaltyPoints,
      cart.customer,
    );
    const netAfterLoyalty = roundCurrency(Math.max(0, netMerchandise - loyaltyRedemption.creditAmount));

    const shipping = calculateShippingSummary(
      items,
      netMerchandise,
      cart.shippingMethod,
      promoResult.unlocksFreeShipping,
    );

    const regionCode = cart.shippingAddress?.regionCode || 'US-CA';
    const tax = calculateTaxSummary(
      items,
      subtotal,
      roundCurrency(totalDiscounts + loyaltyRedemption.creditAmount),
      shipping.shippingFee,
      regionCode,
      cart.customer.isTaxExempt,
    );

    const grandTotal = roundCurrency(netAfterLoyalty + shipping.shippingFee + tax.totalTax);
    const preAuth = runPaymentPreAuth(paymentDetails, grandTotal, this.currency, this.gateway);

    if (!preAuth.authorized) {
      return {
        success: false,
        stage: 'payment_pre_auth',
        reason: preAuth.reason,
        preAuth,
      };
    }

    const pointsEarned = calculateEarnedLoyalty(netAfterLoyalty, cart.customer.tier);
    const order = {
      orderNumber: createOrderNumber('ORD'),
      createdAt: referenceDate.toISOString(),
      status: 'confirmed_pre_auth',
      customerId: cart.customer.id,
      currency: this.currency,
      items,
      shippingAddress: cart.shippingAddress,
      shipping,
      promotions: {
        appliedBundles: bundleResult.appliedBundles,
        appliedPromos: promoResult.appliedPromos,
        rejectedPromos: promoResult.rejectedPromos,
      },
      loyalty: {
        ...loyaltyRedemption,
        pointsEarned,
        projectedBalance: loyaltyRedemption.remainingBalance + pointsEarned,
      },
      totals: {
        subtotal,
        bundleDiscount: bundleResult.totalBundleDiscount,
        promoDiscount: promoResult.totalPromoDiscount,
        loyaltyCredit: loyaltyRedemption.creditAmount,
        shippingFee: shipping.shippingFee,
        taxTotal: tax.totalTax,
        grandTotal,
      },
      paymentPreAuth: preAuth,
    };

    return { success: true, order };
  }
}
