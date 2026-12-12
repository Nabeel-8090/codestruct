export function calcDiscount(items, code, type, val, minSpend, tiers, exclCats, expDate, nowDate, maxCap, allowStack, prevDisc) {
  if (!items || items.length === 0 || !code) {
    return { valid: false, reason: 'missing_input', discount: 0, finalTotal: 0 };
  }
  const ref = nowDate ? new Date(nowDate) : new Date();
  if (expDate) {
    const exp = new Date(expDate);
    if (isNaN(exp.getTime()) || ref.getTime() > exp.getTime()) {
      return { valid: false, reason: 'coupon_expired', discount: 0, finalTotal: 0 };
    }
  }
  let fullSub = 0;
  for (let i = 0; i < items.length; i++) {
    if (items[i].unitPrice > 0 && items[i].quantity > 0) {
      fullSub += items[i].unitPrice * items[i].quantity;
    }
  }
  let eligSub = 0;
  for (let i = 0; i < items.length; i++) {
    let skip = false;
    if (exclCats && exclCats.length > 0) {
      for (let j = 0; j < exclCats.length; j++) {
        if ((items[i].category || '').toLowerCase() === exclCats[j].toLowerCase()) {
          skip = true;
          break;
        }
      }
    }
    if (!skip && items[i].unitPrice > 0 && items[i].quantity > 0) {
      eligSub += items[i].unitPrice * items[i].quantity;
    }
  }
  if (minSpend && eligSub < minSpend) {
    return { valid: false, reason: 'minimum_spend_not_met', discount: 0, finalTotal: Math.round(fullSub * 100) / 100 };
  }
  let disc = 0;
  if (type === 'percentage') {
    disc = eligSub * (val / 100);
  } else if (type === 'fixed') {
    disc = val;
  } else if (type === 'tiered') {
    if (tiers && tiers.length > 0) {
      let bestRate = 0;
      let bestMin = -1;
      for (let k = 0; k < tiers.length; k++) {
        if (eligSub >= tiers[k].minSpend && tiers[k].minSpend > bestMin) {
          bestMin = tiers[k].minSpend;
          bestRate = tiers[k].rate;
        }
      }
      disc = eligSub * (bestRate / 100);
    }
  }
  if (maxCap && disc > maxCap) {
    disc = maxCap;
  }
  if (allowStack && prevDisc > 0) {
    disc = disc + prevDisc;
  }
  if (disc > eligSub) {
    disc = eligSub;
  }
  const finalDisc = Math.round((disc + Number.EPSILON) * 100) / 100;
  const finalTot = Math.round(((fullSub - finalDisc) + Number.EPSILON) * 100) / 100;
  return { valid: true, reason: null, discount: finalDisc, finalTotal: finalTot };
}
