export function processHotelBookingAction(
  actionType,
  payload,
  roomCatalog,
  reservationStore,
  seasonRules,
  promoTable,
  tierConfig,
  taxPercent,
  auditEvents
) {
  var DAY_MS = 86400000;
  var HOUR_MS = 3600000;
  if (!auditEvents) auditEvents = [];

  if (actionType === "search" || actionType === "quote" || actionType === "confirm") {
    if (!payload || !payload.checkIn || !payload.checkOut) {
      throw new Error("Missing check-in or check-out date");
    }
    var inStr = payload.checkIn.length === 10 ? payload.checkIn + "T00:00:00Z" : payload.checkIn;
    var outStr = payload.checkOut.length === 10 ? payload.checkOut + "T00:00:00Z" : payload.checkOut;
    var inMs = Date.parse(inStr);
    var outMs = Date.parse(outStr);
    if (isNaN(inMs) || isNaN(outMs) || outMs <= inMs) {
      throw new Error("Invalid stay window");
    }

    if (actionType === "search") {
      var guestNeed = payload.guests || 1;
      var matches = [];
      for (var ri = 0; ri < roomCatalog.length; ri++) {
        var rm = roomCatalog[ri];
        if (rm.maxGuests < guestNeed) continue;
        var blocked = false;
        for (var bi = 0; bi < reservationStore.length; bi++) {
          var existing = reservationStore[bi];
          if (existing.roomId === rm.id && existing.status !== "cancelled") {
            var eIn = Date.parse(existing.checkIn.length === 10 ? existing.checkIn + "T00:00:00Z" : existing.checkIn);
            var eOut = Date.parse(existing.checkOut.length === 10 ? existing.checkOut + "T00:00:00Z" : existing.checkOut);
            if (inMs < eOut && eIn < outMs) {
              blocked = true;
              break;
            }
          }
        }
        if (blocked) continue;

        var nightList = [];
        var sub = 0;
        for (var cur = inMs; cur < outMs; cur += DAY_MS) {
          var dt = new Date(cur);
          var isoDay = dt.toISOString().slice(0, 10);
          var dow = dt.getUTCDay();
          var wkMult = dow === 5 || dow === 6 ? (payload.weekendMultiplier || 1.2) : 1.0;
          var sMult = 1.0;
          var sName = "standard";
          if (seasonRules) {
            for (var si = 0; si < seasonRules.length; si++) {
              var sr = seasonRules[si];
              if (!sr.roomTypes || sr.roomTypes.indexOf(rm.type) !== -1) {
                if (isoDay >= sr.startDate && isoDay <= sr.endDate && sr.multiplier > sMult) {
                  sMult = sr.multiplier;
                  sName = sr.name;
                }
              }
            }
          }
          var rateVal = Math.round(rm.baseRate * sMult * wkMult * 100) / 100;
          sub = Math.round((sub + rateVal) * 100) / 100;
          nightList.push({
            date: isoDay,
            isWeekend: dow === 5 || dow === 6,
            season: sName,
            multiplier: Math.round(sMult * wkMult * 100) / 100,
            rate: rateVal,
          });
        }
        var txRate = taxPercent !== undefined ? taxPercent : 0.12;
        var tx = Math.round(sub * txRate * 100) / 100;
        var tot = Math.round((sub + tx) * 100) / 100;
        matches.push({
          room: rm,
          quote: {
            roomId: rm.id,
            nights: nightList.length,
            nightlyBreakdown: nightList,
            subtotal: sub,
            discount: 0,
            taxes: tx,
            total: tot,
          },
        });
      }
      matches.sort(function (a, b) {
        return a.quote.total - b.quote.total;
      });
      auditEvents.push({ type: "search", count: matches.length, at: payload.at || new Date().toISOString() });
      return matches;
    }

    var targetRoom = null;
    for (var rIdx = 0; rIdx < roomCatalog.length; rIdx++) {
      if (roomCatalog[rIdx].id === payload.roomId) {
        targetRoom = roomCatalog[rIdx];
        break;
      }
    }
    if (!targetRoom) {
      throw new Error("Room not found: " + payload.roomId);
    }
    var reqGuests = payload.guests || 1;
    if (reqGuests > targetRoom.maxGuests) {
      throw new Error("Guest limit exceeded");
    }

    for (var chk = 0; chk < reservationStore.length; chk++) {
      var resItem = reservationStore[chk];
      if (resItem.roomId === targetRoom.id && resItem.status !== "cancelled") {
        var rIn = Date.parse(resItem.checkIn.length === 10 ? resItem.checkIn + "T00:00:00Z" : resItem.checkIn);
        var rOut = Date.parse(resItem.checkOut.length === 10 ? resItem.checkOut + "T00:00:00Z" : resItem.checkOut);
        if (inMs < rOut && rIn < outMs) {
          throw new Error("Room unavailable for requested overlap");
        }
      }
    }

    var qNights = [];
    var qSub = 0;
    for (var qTs = inMs; qTs < outMs; qTs += DAY_MS) {
      var qDt = new Date(qTs);
      var qDay = qDt.toISOString().slice(0, 10);
      var qDow = qDt.getUTCDay();
      var qWk = qDow === 5 || qDow === 6 ? (payload.weekendMultiplier || 1.2) : 1.0;
      var qSeas = 1.0;
      var qSeasName = "standard";
      if (seasonRules) {
        for (var qsi = 0; qsi < seasonRules.length; qsi++) {
          var qRule = seasonRules[qsi];
          if (!qRule.roomTypes || qRule.roomTypes.indexOf(targetRoom.type) !== -1) {
            if (qDay >= qRule.startDate && qDay <= qRule.endDate && qRule.multiplier > qSeas) {
              qSeas = qRule.multiplier;
              qSeasName = qRule.name;
            }
          }
        }
      }
      var nightPrice = Math.round(targetRoom.baseRate * qSeas * qWk * 100) / 100;
      qSub = Math.round((qSub + nightPrice) * 100) / 100;
      qNights.push({
        date: qDay,
        isWeekend: qDow === 5 || qDow === 6,
        season: qSeasName,
        multiplier: Math.round(qSeas * qWk * 100) / 100,
        rate: nightPrice,
      });
    }

    var promoRate = 0;
    if (payload.promoCode && promoTable && promoTable[payload.promoCode]) {
      promoRate = Math.max(0, Math.min(0.5, promoTable[payload.promoCode]));
    } else if (payload.promoDiscountRate) {
      promoRate = Math.max(0, Math.min(0.5, payload.promoDiscountRate));
    }

    var discAmt = Math.round(qSub * promoRate * 100) / 100;
    var taxable = Math.round((qSub - discAmt) * 100) / 100;
    var effectiveTax = taxPercent !== undefined ? taxPercent : 0.12;
    var taxAmt = Math.round(taxable * effectiveTax * 100) / 100;
    var grandTotal = Math.round((taxable + taxAmt) * 100) / 100;

    var quoteObj = {
      roomId: targetRoom.id,
      nights: qNights.length,
      nightlyBreakdown: qNights,
      subtotal: qSub,
      discount: discAmt,
      taxes: taxAmt,
      total: grandTotal,
    };

    if (actionType === "quote") {
      return quoteObj;
    }

    var code = "RES-" + String(reservationStore.length + 1).padStart(5, "0");
    var newRes = {
      confirmationCode: code,
      roomId: targetRoom.id,
      guestId: payload.guestId,
      guests: reqGuests,
      checkIn: payload.checkIn,
      checkOut: payload.checkOut,
      nonRefundable: Boolean(payload.nonRefundable),
      totalPaid: grandTotal,
      quote: quoteObj,
      status: "confirmed",
      createdAt: payload.bookedAt || new Date().toISOString(),
    };
    reservationStore.push(newRes);
    auditEvents.push({ type: "confirm", code: code, total: grandTotal });
    return newRes;
  } else if (actionType === "cancel") {
    var foundRes = null;
    for (var ci = 0; ci < reservationStore.length; ci++) {
      if (reservationStore[ci].confirmationCode === payload.confirmationCode) {
        foundRes = reservationStore[ci];
        break;
      }
    }
    if (!foundRes) {
      throw new Error("Reservation missing: " + payload.confirmationCode);
    }
    if (foundRes.status === "cancelled") {
      throw new Error("Already cancelled");
    }

    var refundResult;
    if (foundRes.nonRefundable) {
      refundResult = {
        refundableAmount: 0,
        retainedAmount: foundRes.totalPaid,
        refundRate: 0,
        tierLabel: "non_refundable",
      };
    } else {
      var ciStr = foundRes.checkIn.length === 10 ? foundRes.checkIn + "T00:00:00Z" : foundRes.checkIn;
      var caStr = payload.cancelledAt.length === 10 ? payload.cancelledAt + "T00:00:00Z" : payload.cancelledAt;
      var hrs = (Date.parse(ciStr) - Date.parse(caStr)) / HOUR_MS;
      var activeTiers = tierConfig || [
        { minHoursBefore: 168, refundRate: 1.0, label: "full_refund" },
        { minHoursBefore: 48, refundRate: 0.5, label: "partial_50" },
        { minHoursBefore: 24, refundRate: 0.25, label: "partial_25" },
        { minHoursBefore: 0, refundRate: 0.0, label: "no_refund" },
      ];
      activeTiers = activeTiers.slice().sort(function (a, b) {
        return b.minHoursBefore - a.minHoursBefore;
      });
      var matchedTier = { minHoursBefore: 0, refundRate: 0, label: "no_refund" };
      for (var ti = 0; ti < activeTiers.length; ti++) {
        if (hrs >= activeTiers[ti].minHoursBefore) {
          matchedTier = activeTiers[ti];
          break;
        }
      }
      var refAmt = Math.round(foundRes.totalPaid * matchedTier.refundRate * 100) / 100;
      var retAmt = Math.round((foundRes.totalPaid - refAmt) * 100) / 100;
      refundResult = {
        refundableAmount: refAmt,
        retainedAmount: retAmt,
        refundRate: matchedTier.refundRate,
        tierLabel: matchedTier.label,
        hoursBeforeCheckIn: Math.round(hrs * 100) / 100,
      };
    }

    foundRes.status = "cancelled";
    foundRes.cancelledAt = payload.cancelledAt;
    foundRes.refund = refundResult;
    auditEvents.push({ type: "cancel", code: foundRes.confirmationCode, refund: refundResult.refundableAmount });
    return { reservation: foundRes, refund: refundResult };
  }

  throw new Error("Unsupported booking action: " + actionType);
}
