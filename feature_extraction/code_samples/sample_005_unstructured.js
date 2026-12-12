export function runCartMutationsAndCheckout(
  customerId,
  customerTier,
  customerPoints,
  isTaxExempt,
  initialCartItems,
  cartActions,
  bundleRules,
  promoCatalog,
  initialPromoCodes,
  shippingAddress,
  shippingMethod,
  requestedLoyaltyPts,
  paymentDetails,
  gatewayClient,
  currencyCode,
  refDateInput
) {
  const refDate = refDateInput ? new Date(refDateInput) : new Date();
  const currency = currencyCode || 'USD';
  let tier = customerTier || 'bronze';
  if (tier !== 'bronze' && tier !== 'silver' && tier !== 'gold' && tier !== 'platinum') {
    tier = 'bronze';
  }
  let availLoyalty = customerPoints > 0 ? Math.floor(Number(customerPoints)) : 0;
  const cartItems = [];

  if (Array.isArray(initialCartItems)) {
    for (let i = 0; i < initialCartItems.length; i++) {
      const p = initialCartItems[i];
      if (!p || !p.sku) continue;
      const qty = p.quantity > 0 ? Math.floor(Number(p.quantity)) : 1;
      const maxStock = p.availableStock !== undefined ? Math.floor(Number(p.availableStock)) : 999999;
      let foundIdx = -1;
      for (let j = 0; j < cartItems.length; j++) {
        if (cartItems[j].sku === p.sku) {
          foundIdx = j;
          break;
        }
      }
      if (foundIdx >= 0) {
        const nextQty = cartItems[foundIdx].quantity + qty;
        cartItems[foundIdx].quantity = nextQty > maxStock ? maxStock : nextQty;
      } else if (qty > 0 && maxStock > 0) {
        cartItems.push({
          sku: p.sku,
          name: p.name || p.sku,
          category: p.category || 'general',
          taxCategory: p.taxCategory || 'standard',
          unitPrice: Math.round(((Math.max(0, Number(p.unitPrice) || 0)) + Number.EPSILON) * 100) / 100,
          weightKg: Math.max(0, Number(p.weightKg) || 0),
          isDigital: Boolean(p.isDigital),
          availableStock: maxStock,
          quantity: qty > maxStock ? maxStock : qty,
        });
      }
    }
  }

  const promoCodes = [];
  if (Array.isArray(initialPromoCodes)) {
    for (let i = 0; i < initialPromoCodes.length; i++) {
      if (typeof initialPromoCodes[i] === 'string' && initialPromoCodes[i].trim().length > 0) {
        const normalized = initialPromoCodes[i].trim().toUpperCase();
        if (promoCodes.indexOf(normalized) === -1) {
          promoCodes.push(normalized);
        }
      }
    }
  }

  let shipMethod = shippingMethod || 'standard';
  let redeemPts = requestedLoyaltyPts > 0 ? Math.floor(Number(requestedLoyaltyPts)) : 0;
  let shipAddr = shippingAddress ? Object.assign({}, shippingAddress) : null;

  if (Array.isArray(cartActions)) {
    for (let a = 0; a < cartActions.length; a++) {
      const act = cartActions[a];
      if (!act || !act.type) continue;
      if (act.type === 'ADD') {
        if (!act.product || !act.product.sku) {
          throw new Error('Product must have a valid sku');
        }
        const addQty = act.quantity > 0 ? Math.floor(Number(act.quantity)) : 1;
        const cap = act.product.availableStock !== undefined ? Math.floor(Number(act.product.availableStock)) : 999999;
        let idx = -1;
        for (let j = 0; j < cartItems.length; j++) {
          if (cartItems[j].sku === act.product.sku) {
            idx = j;
            break;
          }
        }
        if (idx >= 0) {
          const updated = cartItems[idx].quantity + addQty;
          if (updated <= 0) throw new Error('Insufficient stock for SKU ' + act.product.sku);
          cartItems[idx].quantity = updated > cap ? cap : updated;
        } else {
          if (cap <= 0) throw new Error('Insufficient stock for SKU ' + act.product.sku);
          cartItems.push({
            sku: act.product.sku,
            name: act.product.name || act.product.sku,
            category: act.product.category || 'general',
            taxCategory: act.product.taxCategory || 'standard',
            unitPrice: Math.round(((Math.max(0, Number(act.product.unitPrice) || 0)) + Number.EPSILON) * 100) / 100,
            weightKg: Math.max(0, Number(act.product.weightKg) || 0),
            isDigital: Boolean(act.product.isDigital),
            availableStock: cap,
            quantity: addQty > cap ? cap : addQty,
          });
        }
      } else if (act.type === 'UPDATE_QTY') {
        for (let j = 0; j < cartItems.length; j++) {
          if (cartItems[j].sku === act.sku) {
            const nextQ = Math.floor(Number(act.quantity) || 0);
            if (nextQ <= 0) {
              cartItems.splice(j, 1);
            } else {
              if (nextQ > cartItems[j].availableStock) {
                throw new Error('Requested quantity exceeds stock for SKU ' + act.sku);
              }
              cartItems[j].quantity = nextQ;
            }
            break;
          }
        }
      } else if (act.type === 'REMOVE') {
        for (let j = 0; j < cartItems.length; j++) {
          if (cartItems[j].sku === act.sku) {
            cartItems.splice(j, 1);
            break;
          }
        }
      } else if (act.type === 'APPLY_PROMO') {
        if (typeof act.code === 'string' && act.code.trim().length > 0) {
          const upper = act.code.trim().toUpperCase();
          if (promoCodes.indexOf(upper) === -1) promoCodes.push(upper);
        }
      } else if (act.type === 'REMOVE_PROMO') {
        if (typeof act.code === 'string') {
          const upper = act.code.trim().toUpperCase();
          const idx = promoCodes.indexOf(upper);
          if (idx >= 0) promoCodes.splice(idx, 1);
        }
      } else if (act.type === 'SET_SHIPPING') {
        if (act.method) shipMethod = act.method;
        if (act.address) shipAddr = Object.assign({}, act.address);
      } else if (act.type === 'SET_LOYALTY') {
        redeemPts = act.points > 0 ? Math.floor(Number(act.points)) : 0;
      }
    }
  }

  if (cartItems.length === 0) {
    return { success: false, stage: 'cart_validation', reason: 'empty_cart' };
  }

  let needsPhysical = false;
  for (let i = 0; i < cartItems.length; i++) {
    if (!cartItems[i].isDigital) {
      needsPhysical = true;
      break;
    }
  }
  if (needsPhysical) {
    if (!shipAddr || !shipAddr.line1 || !shipAddr.city || !shipAddr.regionCode || !shipAddr.postalCode) {
      return { success: false, stage: 'shipping_validation', reason: 'incomplete_shipping_address' };
    }
  }

  let subtotal = 0;
  for (let i = 0; i < cartItems.length; i++) {
    subtotal += cartItems[i].unitPrice * cartItems[i].quantity;
  }
  subtotal = Math.round((subtotal + Number.EPSILON) * 100) / 100;

  const remainingQty = {};
  const skuPrices = {};
  for (let i = 0; i < cartItems.length; i++) {
    remainingQty[cartItems[i].sku] = cartItems[i].quantity;
    skuPrices[cartItems[i].sku] = cartItems[i].unitPrice;
  }

  const appliedBundles = [];
  let totalBundleDiscount = 0;
  if (Array.isArray(bundleRules)) {
    for (let b = 0; b < bundleRules.length; b++) {
      const rule = bundleRules[b];
      if (!rule || !Array.isArray(rule.requirements) || rule.requirements.length === 0) continue;
      let maxSets = 999999;
      let setVal = 0;
      let invalidReq = false;
      for (let r = 0; r < rule.requirements.length; r++) {
        const req = rule.requirements[r];
        const reqQ = Math.floor(Number(req.quantity) || 0);
        if (reqQ <= 0) {
          invalidReq = true;
          break;
        }
        const avail = remainingQty[req.sku] || 0;
        const possible = Math.floor(avail / reqQ);
        if (possible < maxSets) maxSets = possible;
        setVal += (skuPrices[req.sku] || 0) * reqQ;
      }
      if (invalidReq || maxSets <= 0 || maxSets === 999999) continue;
      if (rule.maxApplications && maxSets > rule.maxApplications) {
        maxSets = rule.maxApplications;
      }
      if (maxSets <= 0) continue;
      for (let r = 0; r < rule.requirements.length; r++) {
        const req = rule.requirements[r];
        remainingQty[req.sku] = (remainingQty[req.sku] || 0) - maxSets * req.quantity;
      }
      let perSetDisc = 0;
      if (rule.discountType === 'percentage') {
        perSetDisc = setVal * (rule.discountValue / 100);
      } else {
        perSetDisc = Math.min(setVal, Number(rule.discountValue) || 0);
      }
      const bDisc = Math.round(((perSetDisc * maxSets) + Number.EPSILON) * 100) / 100;
      totalBundleDiscount = Math.round(((totalBundleDiscount + bDisc) + Number.EPSILON) * 100) / 100;
      appliedBundles.push({
        id: rule.id,
        title: rule.title || rule.id,
        applications: maxSets,
        discount: bDisc,
      });
    }
  }

  let runningAfterBundles = Math.round(((Math.max(0, subtotal - totalBundleDiscount)) + Number.EPSILON) * 100) / 100;
  const appliedPromos = [];
  const rejectedPromos = [];
  let totalPromoDiscount = 0;
  let unlocksFreeShipping = false;
  let exclusiveUsed = false;

  if (promoCatalog) {
    for (let p = 0; p < promoCodes.length; p++) {
      const code = promoCodes[p];
      const promo = promoCatalog[code];
      if (!promo) {
        rejectedPromos.push({ code, reason: 'unknown_code' });
        continue;
      }
      if (promo.expiresAt && refDate.getTime() > new Date(promo.expiresAt).getTime()) {
        rejectedPromos.push({ code, reason: 'expired' });
        continue;
      }
      if (Array.isArray(promo.allowedTiers) && promo.allowedTiers.indexOf(tier) === -1) {
        rejectedPromos.push({ code, reason: 'tier_restricted' });
        continue;
      }
      if (exclusiveUsed || (!promo.stackable && appliedPromos.length > 0)) {
        rejectedPromos.push({ code, reason: 'not_stackable' });
        continue;
      }
      let eligBase = 0;
      for (let i = 0; i < cartItems.length; i++) {
        const itCat = cartItems[i].category.toLowerCase();
        let isExcl = false;
        if (Array.isArray(promo.excludedCategories)) {
          for (let e = 0; e < promo.excludedCategories.length; e++) {
            if (promo.excludedCategories[e].toLowerCase() === itCat) {
              isExcl = true;
              break;
            }
          }
        }
        if (isExcl) continue;
        if (Array.isArray(promo.includedCategories)) {
          let isIncl = false;
          for (let inc = 0; inc < promo.includedCategories.length; inc++) {
            if (promo.includedCategories[inc].toLowerCase() === itCat) {
              isIncl = true;
              break;
            }
          }
          if (!isIncl) continue;
        }
        eligBase += cartItems[i].unitPrice * cartItems[i].quantity;
      }
      if (eligBase > runningAfterBundles) eligBase = runningAfterBundles;
      eligBase = Math.round((eligBase + Number.EPSILON) * 100) / 100;
      if (eligBase < (promo.minSpend || 0)) {
        rejectedPromos.push({ code, reason: 'minimum_spend_not_met' });
        continue;
      }
      let rawDisc = 0;
      if (promo.type === 'percentage') {
        rawDisc = eligBase * (promo.value / 100);
      } else if (promo.type === 'fixed') {
        rawDisc = promo.value;
      } else if (promo.type === 'free_shipping') {
        unlocksFreeShipping = true;
      }
      if (promo.maxDiscount && rawDisc > promo.maxDiscount) {
        rawDisc = promo.maxDiscount;
      }
      const pDisc = Math.round((Math.min(rawDisc, runningAfterBundles) + Number.EPSILON) * 100) / 100;
      runningAfterBundles = Math.round(((runningAfterBundles - pDisc) + Number.EPSILON) * 100) / 100;
      totalPromoDiscount = Math.round(((totalPromoDiscount + pDisc) + Number.EPSILON) * 100) / 100;
      if (!promo.stackable) exclusiveUsed = true;
      appliedPromos.push({
        code,
        type: promo.type,
        discount: pDisc,
        unlocksFreeShipping: promo.type === 'free_shipping',
      });
    }
  }

  const totalDiscounts = Math.round(((totalBundleDiscount + totalPromoDiscount) + Number.EPSILON) * 100) / 100;
  const netMerchandise = Math.round(((Math.max(0, subtotal - totalDiscounts)) + Number.EPSILON) * 100) / 100;

  let earnRate = 1;
  let ptVal = 0.01;
  let maxShare = 0.25;
  if (tier === 'silver') {
    earnRate = 1.25;
    ptVal = 0.01;
    maxShare = 0.35;
  } else if (tier === 'gold') {
    earnRate = 1.5;
    ptVal = 0.012;
    maxShare = 0.5;
  } else if (tier === 'platinum') {
    earnRate = 2.0;
    ptVal = 0.015;
    maxShare = 0.75;
  }

  const maxRedeemUsd = Math.round(((netMerchandise * maxShare) + Number.EPSILON) * 100) / 100;
  const maxPtsByVal = Math.floor(maxRedeemUsd / ptVal);
  let ptsRedeemed = redeemPts;
  if (ptsRedeemed > availLoyalty) ptsRedeemed = availLoyalty;
  if (ptsRedeemed > maxPtsByVal) ptsRedeemed = maxPtsByVal;
  const loyaltyCredit = Math.round(((ptsRedeemed * ptVal) + Number.EPSILON) * 100) / 100;
  const remainingLoyalty = availLoyalty - ptsRedeemed;
  const netAfterLoyalty = Math.round(((Math.max(0, netMerchandise - loyaltyCredit)) + Number.EPSILON) * 100) / 100;

  let shippingFee = 0;
  let estDays = 0;
  let freeShipReason = null;
  let finalShipMethod = shipMethod;

  if (!needsPhysical) {
    finalShipMethod = 'digital';
    freeShipReason = 'digital_only';
  } else {
    let physWeight = 0;
    for (let i = 0; i < cartItems.length; i++) {
      if (!cartItems[i].isDigital) {
        physWeight += cartItems[i].weightKg * cartItems[i].quantity;
      }
    }
    if (shipMethod === 'expedited') {
      estDays = 2;
      if (netMerchandise >= 250) {
        freeShipReason = 'threshold_met';
      } else {
        shippingFee = Math.round(((16.5 + physWeight * 2.25) + Number.EPSILON) * 100) / 100;
      }
    } else if (shipMethod === 'overnight') {
      estDays = 1;
      shippingFee = Math.round(((29.99 + physWeight * 3.75) + Number.EPSILON) * 100) / 100;
    } else {
      finalShipMethod = 'standard';
      estDays = 5;
      if (unlocksFreeShipping) {
        freeShipReason = 'promo_code';
      } else if (netMerchandise >= 100) {
        freeShipReason = 'threshold_met';
      } else {
        shippingFee = Math.round(((7.99 + physWeight * 1.15) + Number.EPSILON) * 100) / 100;
      }
    }
  }

  const regionCode = (shipAddr && shipAddr.regionCode) ? shipAddr.regionCode : 'US-CA';
  let itemsTax = 0;
  let shippingTax = 0;
  if (!isTaxExempt) {
    const combinedDiscount = Math.round(((totalDiscounts + loyaltyCredit) + Number.EPSILON) * 100) / 100;
    const discRatio = subtotal > 0 ? Math.max(0, (subtotal - combinedDiscount) / subtotal) : 1;
    let stdRate = 0.05;
    let redRate = 0.02;
    let digRate = 0.05;
    if (regionCode === 'US-CA') {
      stdRate = 0.0825;
      redRate = 0.025;
      digRate = 0;
    } else if (regionCode === 'US-NY') {
      stdRate = 0.08875;
      redRate = 0.04;
      digRate = 0.08875;
    } else if (regionCode === 'US-TX') {
      stdRate = 0.0625;
      redRate = 0.02;
      digRate = 0.0625;
    } else if (regionCode === 'US-OR') {
      stdRate = 0;
      redRate = 0;
      digRate = 0;
    } else if (regionCode === 'CA-ON') {
      stdRate = 0.13;
      redRate = 0.05;
      digRate = 0.13;
    } else if (regionCode === 'EU-DE') {
      stdRate = 0.19;
      redRate = 0.07;
      digRate = 0.19;
    } else if (regionCode === 'UK') {
      stdRate = 0.2;
      redRate = 0.05;
      digRate = 0.2;
    }
    for (let i = 0; i < cartItems.length; i++) {
      const it = cartItems[i];
      const taxableLine = it.unitPrice * it.quantity * discRatio;
      let r = stdRate;
      if (it.isDigital) r = digRate;
      else if (it.taxCategory === 'reduced') r = redRate;
      else if (it.taxCategory === 'exempt') r = 0;
      itemsTax += taxableLine * r;
    }
    itemsTax = Math.round((itemsTax + Number.EPSILON) * 100) / 100;
    shippingTax = Math.round(((shippingFee * stdRate) + Number.EPSILON) * 100) / 100;
  }
  const totalTax = Math.round(((itemsTax + shippingTax) + Number.EPSILON) * 100) / 100;
  const grandTotal = Math.round(((netAfterLoyalty + shippingFee + totalTax) + Number.EPSILON) * 100) / 100;

  let preAuth = null;
  if (grandTotal <= 0) {
    preAuth = {
      authorized: true,
      status: 'zero_due_settled',
      authorizationId: 'AUTH-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000),
      amountAuthorized: 0,
      giftCardCharged: 0,
      primaryCharged: 0,
    };
  } else {
    if (!paymentDetails || !paymentDetails.method) {
      return {
        success: false,
        stage: 'payment_pre_auth',
        reason: 'missing_payment_method',
        preAuth: { authorized: false, status: 'validation_failed', reason: 'missing_payment_method', amountAuthorized: 0 },
      };
    }
    if (paymentDetails.method === 'card') {
      const digits = String(paymentDetails.cardNumber || '').replace(/\s+/g, '');
      if (digits.length < 12 || digits.length > 19) {
        return {
          success: false,
          stage: 'payment_pre_auth',
          reason: 'invalid_card_number',
          preAuth: { authorized: false, status: 'validation_failed', reason: 'invalid_card_number', amountAuthorized: 0 },
        };
      }
      if (!/^\d{3,4}$/.test(String(paymentDetails.cvv || ''))) {
        return {
          success: false,
          stage: 'payment_pre_auth',
          reason: 'invalid_cvv',
          preAuth: { authorized: false, status: 'validation_failed', reason: 'invalid_cvv', amountAuthorized: 0 },
        };
      }
      if (!paymentDetails.expYear || !paymentDetails.expMonth) {
        return {
          success: false,
          stage: 'payment_pre_auth',
          reason: 'missing_card_expiry',
          preAuth: { authorized: false, status: 'validation_failed', reason: 'missing_card_expiry', amountAuthorized: 0 },
        };
      }
    } else if (paymentDetails.method === 'wallet' && !paymentDetails.walletToken) {
      return {
        success: false,
        stage: 'payment_pre_auth',
        reason: 'missing_wallet_token',
        preAuth: { authorized: false, status: 'validation_failed', reason: 'missing_wallet_token', amountAuthorized: 0 },
      };
    }

    const gcBal = Math.max(0, Number(paymentDetails.giftCardBalance) || 0);
    const gcCharged = Math.round((Math.min(grandTotal, gcBal) + Number.EPSILON) * 100) / 100;
    const primCharged = Math.round(((grandTotal - gcCharged) + Number.EPSILON) * 100) / 100;

    if (gatewayClient && typeof gatewayClient.preAuthorize === 'function') {
      preAuth = gatewayClient.preAuthorize({
        payment: paymentDetails,
        primaryCharge: primCharged,
        giftCardCharged: gcCharged,
        currency,
      });
    } else if (primCharged > 10000 && paymentDetails.method === 'card' && !paymentDetails.highValueVerified) {
      preAuth = { authorized: false, status: 'declined', reason: 'high_value_verification_required', amountAuthorized: 0 };
    } else {
      preAuth = {
        authorized: true,
        status: 'pre_authorized',
        authorizationId: 'AUTH-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000),
        amountAuthorized: grandTotal,
        giftCardCharged: gcCharged,
        primaryCharged: primCharged,
        currency,
      };
    }
  }

  if (!preAuth.authorized) {
    return {
      success: false,
      stage: 'payment_pre_auth',
      reason: preAuth.reason,
      preAuth,
    };
  }

  const ptsEarned = Math.floor(Math.max(0, netAfterLoyalty) * earnRate);
  const order = {
    orderNumber: 'ORD-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000),
    createdAt: refDate.toISOString(),
    status: 'confirmed_pre_auth',
    customerId: customerId || 'guest',
    currency,
    items: cartItems,
    shippingAddress: shipAddr,
    shipping: {
      method: finalShipMethod,
      shippingFee,
      estimatedDays: estDays,
      freeShippingReason: freeShipReason,
    },
    promotions: {
      appliedBundles,
      appliedPromos,
      rejectedPromos,
    },
    loyalty: {
      pointsRedeemed: ptsRedeemed,
      creditAmount: loyaltyCredit,
      remainingBalance: remainingLoyalty,
      pointValueUsd: ptVal,
      pointsEarned: ptsEarned,
      projectedBalance: remainingLoyalty + ptsEarned,
    },
    totals: {
      subtotal,
      bundleDiscount: totalBundleDiscount,
      promoDiscount: totalPromoDiscount,
      loyaltyCredit,
      shippingFee,
      taxTotal,
      grandTotal,
    },
    paymentPreAuth: preAuth,
  };

  return { success: true, order };
}
