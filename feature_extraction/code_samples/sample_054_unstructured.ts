export interface ShippingRateBundle {
  quotes: any[];
  errors: any[];
  bestPrice?: any;
  fastest?: any;
  meta?: Record<string, any>;
}

export class ShippingEngineLegacy {
  public defaultDivisor = 5000;
  public lastComputedQuotes: any[] = [];

  public calculateAllCarrierRates(
    cartItems: any[],
    originInfo: any,
    destInfo: any,
    speedTier: string,
    loyalty: string,
    promoTag: any,
    insuredCents: number,
    carrierConfigs: any[],
    taxMultiplier?: number
  ): ShippingRateBundle {
    const quotes: any[] = [];
    const errors: any[] = [];

    if (!cartItems || cartItems.length === 0) {
      return { quotes: [], errors: [{ code: 'NO_ITEMS' }] };
    }

    for (let cIdx = 0; cIdx < carrierConfigs.length; cIdx++) {
      const cfg = carrierConfigs[cIdx];
      if (!cfg || !cfg.carrierId) {
        continue;
      }

      let tierSupported = false;
      if (Array.isArray(cfg.supportedTiers)) {
        for (let t = 0; t < cfg.supportedTiers.length; t++) {
          if (cfg.supportedTiers[t] === speedTier) {
            tierSupported = true;
            break;
          }
        }
      }
      if (!tierSupported) {
        errors.push({ carrierId: cfg.carrierId, reason: 'UNSUPPORTED_TIER' });
        continue;
      }

      let zoneName = 'INTERNATIONAL_FAR';
      const origC = String(originInfo.countryCode || '').toUpperCase();
      const destC = String(destInfo.countryCode || '').toUpperCase();
      const origR = String(originInfo.regionCode || '').toUpperCase();
      const destR = String(destInfo.regionCode || '').toUpperCase();

      if (origC === destC) {
        if (origR === destR) {
          zoneName = 'DOMESTIC_LOCAL';
        } else if (origR.charAt(0) === destR.charAt(0)) {
          zoneName = 'DOMESTIC_REGIONAL';
        } else {
          zoneName = 'DOMESTIC_NATIONAL';
        }
      } else {
        if (
          (origC === 'US' && (destC === 'CA' || destC === 'MX')) ||
          (origC === 'CA' && destC === 'US') ||
          (origC === 'DE' && (destC === 'FR' || destC === 'NL' || destC === 'BE' || destC === 'AT')) ||
          (origC === 'GB' && (destC === 'IE' || destC === 'FR' || destC === 'NL'))
        ) {
          zoneName = 'INTERNATIONAL_NEAR';
        }
      }

      let activeSchedule: any = null;
      if (cfg.zoneSchedules) {
        for (let z = 0; z < cfg.zoneSchedules.length; z++) {
          if (cfg.zoneSchedules[z].zone === zoneName) {
            activeSchedule = cfg.zoneSchedules[z];
            break;
          }
        }
      }
      if (!activeSchedule) {
        errors.push({ carrierId: cfg.carrierId, reason: 'ZONE_NOT_SERVICED' });
        continue;
      }

      const div = cfg.volumetricDivisor || this.defaultDivisor;
      let totalActual = 0;
      let totalVol = 0;
      let orderSubtotal = 0;
      let hazmatFee = 0;
      let hasAnyHazmat = false;
      const seenHaz: Record<string, boolean> = {};

      for (let i = 0; i < cartItems.length; i++) {
        const it = cartItems[i];
        const q = it.quantity > 0 ? it.quantity : 0;
        totalActual += (it.unitWeightKg || 0) * q;
        if (it.dimensionsCm) {
          const v = (it.dimensionsCm.lengthCm * it.dimensionsCm.widthCm * it.dimensionsCm.heightCm) / div;
          totalVol += (v > 0 ? v : 0) * q;
        }
        orderSubtotal += (it.unitPriceCents || 0) * q;

        if (it.hazmatClass && it.hazmatClass !== 'NONE' && q > 0) {
          hasAnyHazmat = true;
          const feeLookup = cfg.hazmatFeesCents ? cfg.hazmatFeesCents[it.hazmatClass] || 0 : 0;
          if (!seenHaz[it.hazmatClass]) {
            seenHaz[it.hazmatClass] = true;
            hazmatFee += feeLookup;
          }
          if (it.hazmatClass === 'FLAMMABLE_LIQUID' && q > 1) {
            hazmatFee += Math.round(feeLookup * 0.25) * (q - 1);
          }
        }
      }

      if (hasAnyHazmat && speedTier === 'OVERNIGHT') {
        errors.push({ carrierId: cfg.carrierId, reason: 'HAZMAT_AIR_RESTRICTION' });
        continue;
      }

      let billable = totalActual > totalVol ? totalActual : totalVol;
      billable = Math.ceil(billable * 2) / 2;

      let bracketTotal = activeSchedule.baseFeeCents || 0;
      const sortedBrackets = (activeSchedule.brackets || []).slice().sort((a: any, b: any) => a.maxBillableKg - b.maxBillableKg);
      let matchedBracket = false;
      for (let b = 0; b < sortedBrackets.length; b++) {
        const br = sortedBrackets[b];
        if (billable <= br.maxBillableKg) {
          bracketTotal += (br.flatFeeCents || 0) + Math.round(billable * (br.perKgCents || 0));
          matchedBracket = true;
          break;
        }
      }
      if (!matchedBracket && sortedBrackets.length > 0) {
        const lastBr = sortedBrackets[sortedBrackets.length - 1];
        const overKg = billable - lastBr.maxBillableKg > 0 ? billable - lastBr.maxBillableKg : 0;
        bracketTotal +=
          (lastBr.flatFeeCents || 0) +
          Math.round(lastBr.maxBillableKg * (lastBr.perKgCents || 0)) +
          Math.round(overKg * (lastBr.perKgCents || 0) * 1.35);
      }

      let mult = 1;
      if (cfg.tierMultipliers && cfg.tierMultipliers[speedTier]) {
        mult = cfg.tierMultipliers[speedTier];
      }
      const speedAdjusted = Math.round(bracketTotal * mult);
      const remoteFee = destInfo.isRemoteArea ? cfg.remoteAreaSurchargeCents || 0 : 0;
      const fuelFee = Math.round((speedAdjusted + remoteFee) * (cfg.fuelSurchargeRate || 0));
      const insFee = Math.round(((insuredCents || 0) * (cfg.insuranceRateBps || 0)) / 10000);

      let freeApplied = false;
      if (cfg.freeShippingThresholdCents !== null && cfg.freeShippingThresholdCents !== undefined && !hasAnyHazmat) {
        if (speedTier === 'ECONOMY' || speedTier === 'STANDARD') {
          if (zoneName !== 'INTERNATIONAL_FAR') {
            let factor = 1;
            if (loyalty === 'GOLD') {
              factor = 0.7;
            } else if (loyalty === 'SILVER') {
              factor = 0.85;
            }
            if (orderSubtotal >= Math.round(cfg.freeShippingThresholdCents * factor)) {
              freeApplied = true;
            }
          }
        }
      }

      let promoDiscount = 0;
      if (freeApplied) {
        promoDiscount = speedAdjusted + fuelFee;
      } else if (promoTag === 'FLAT500' && speedAdjusted > 500) {
        promoDiscount = 500;
      } else if (promoTag === 'HALF_TIER' && speedTier === 'EXPRESS') {
        let dupActual = 0;
        let dupVol = 0;
        for (let i = 0; i < cartItems.length; i++) {
          const it = cartItems[i];
          const q = it.quantity > 0 ? it.quantity : 0;
          dupActual += (it.unitWeightKg || 0) * q;
          if (it.dimensionsCm) {
            dupVol += ((it.dimensionsCm.lengthCm * it.dimensionsCm.widthCm * it.dimensionsCm.heightCm) / div) * q;
          }
        }
        if (Math.max(dupActual, dupVol) < 10) {
          promoDiscount = Math.round(speedAdjusted * 0.15);
        }
      }

      let finalTotal = speedAdjusted + hazmatFee + remoteFee + fuelFee + insFee - promoDiscount;
      if (taxMultiplier && taxMultiplier > 1) {
        finalTotal = Math.round(finalTotal * taxMultiplier);
      }
      if (finalTotal < 0) {
        finalTotal = 0;
      }

      let days = activeSchedule.estimatedTransitDays || 3;
      if (speedTier === 'ECONOMY') {
        days += 2;
      } else if (speedTier === 'EXPRESS') {
        days -= 1;
      } else if (speedTier === 'OVERNIGHT') {
        days -= 3;
      }
      if (destInfo.isRemoteArea) {
        days += 2;
      }
      if (days < 1) {
        days = 1;
      }

      quotes.push({
        carrierId: cfg.carrierId,
        carrierName: cfg.carrierName,
        tier: speedTier,
        zone: zoneName,
        billableWeightKg: billable,
        actualWeightKg: Number(totalActual.toFixed(3)),
        volumetricWeightKg: Number(totalVol.toFixed(3)),
        estimatedTransitDays: days,
        freeShippingApplied: freeApplied,
        totalCents: finalTotal,
        breakdown: {
          baseAndWeightCents: bracketTotal,
          tierAdjustedCents: speedAdjusted,
          hazmatSurchargeCents: hazmatFee,
          remoteSurchargeCents: remoteFee,
          fuelSurchargeCents: fuelFee,
          insuranceCents: insFee,
          discountCents: promoDiscount,
          totalCents: finalTotal,
        },
      });
    }

    let cheapest: any = null;
    let fastest: any = null;
    for (let qIdx = 0; qIdx < quotes.length; qIdx++) {
      const q = quotes[qIdx];
      if (!cheapest || q.totalCents < cheapest.totalCents) {
        cheapest = q;
      }
      if (!fastest || q.estimatedTransitDays < fastest.estimatedTransitDays) {
        fastest = q;
      }
    }

    quotes.sort((a, b) => a.totalCents - b.totalCents);
    this.lastComputedQuotes = quotes;

    return {
      quotes,
      errors,
      bestPrice: cheapest,
      fastest,
      meta: { count: quotes.length, zoneChecked: true },
    };
  }
}
