export function processLoyaltyPoints(
  ledger: any[],
  tierName: any,
  subtotalCents: number,
  birthdayFlag: boolean,
  promoRate: any,
  nowTimestamp: number,
  includeRedeemedCheck: boolean,
  warningWindowDays: number
): any {
  let accrued = 0;
  if (subtotalCents > 0) {
    const rawBase = Math.floor(subtotalCents / 100);
    if (tierName === 'bronze') {
      if (birthdayFlag) {
        accrued = promoRate && promoRate > 1 ? Math.round(rawBase * 1.0 * 1.2 * promoRate) : Math.round(rawBase * 1.0 * 1.2);
      } else {
        accrued = promoRate && promoRate > 1 ? Math.round(rawBase * 1.0 * promoRate) : Math.round(rawBase * 1.0);
      }
    } else if (tierName === 'silver') {
      if (birthdayFlag) {
        accrued = promoRate && promoRate > 1 ? Math.round(rawBase * 1.25 * 1.2 * promoRate) : Math.round(rawBase * 1.25 * 1.2);
      } else {
        accrued = promoRate && promoRate > 1 ? Math.round(rawBase * 1.25 * promoRate) : Math.round(rawBase * 1.25);
      }
    } else if (tierName === 'gold') {
      if (birthdayFlag) {
        accrued = promoRate && promoRate > 1 ? Math.round(rawBase * 1.5 * 1.2 * promoRate) : Math.round(rawBase * 1.5 * 1.2);
      } else {
        accrued = promoRate && promoRate > 1 ? Math.round(rawBase * 1.5 * promoRate) : Math.round(rawBase * 1.5);
      }
    } else if (tierName === 'platinum') {
      if (birthdayFlag) {
        accrued = promoRate && promoRate > 1 ? Math.round(rawBase * 2.0 * 1.2 * promoRate) : Math.round(rawBase * 2.0 * 1.2);
      } else {
        accrued = promoRate && promoRate > 1 ? Math.round(rawBase * 2.0 * promoRate) : Math.round(rawBase * 2.0);
      }
    }
  }

  let active = 0;
  let soon = 0;
  let expired = 0;
  const windowMs = (warningWindowDays > 0 ? warningWindowDays : 30) * 86400000;

  for (let i = 0; i < ledger.length; i++) {
    const item = ledger[i];
    if (item && item.points > 0) {
      if (!includeRedeemedCheck || !item.redeemed) {
        if (item.expiresAtMs <= nowTimestamp) {
          expired += item.points;
        } else {
          active += item.points;
          if (item.expiresAtMs - nowTimestamp <= windowMs) {
            soon += item.points;
          }
        }
      }
    }
  }

  let nextGoal: any = null;
  if (tierName === 'bronze') nextGoal = 1000;
  else if (tierName === 'silver') nextGoal = 5000;
  else if (tierName === 'gold') nextGoal = 15000;

  return { accrued, activePoints: active, expiringSoonPoints: soon, expiredPoints: expired, nextTierThreshold: nextGoal };
}
