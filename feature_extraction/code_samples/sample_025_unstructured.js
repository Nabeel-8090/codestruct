export function aggregateDashboardAnalytics(
  usersList,
  eventsList,
  subsList,
  invoicesList,
  funnelStepNames,
  currStartIso,
  currEndIso,
  prevStartIso,
  prevEndIso,
  maxCohortMonths,
  windowHours,
  segmentProp,
  includePrevPeriod,
  currencyFactor
) {
  var scale = currencyFactor || 1;
  var maxPeriods = maxCohortMonths ? Math.max(1, maxCohortMonths) : 6;
  if (!funnelStepNames || funnelStepNames.length === 0) {
    throw new Error("Funnel steps missing");
  }

  var currStartMs = Date.parse(currStartIso);
  var currEndMs = Date.parse(currEndIso);
  var currUsers = [];
  for (var ui = 0; ui < usersList.length; ui++) {
    var u = usersList[ui];
    if (u.signedUpAt) {
      var uts = Date.parse(u.signedUpAt);
      if (!isNaN(uts) && uts >= currStartMs && uts <= currEndMs) {
        currUsers.push(u);
      }
    }
  }

  var currEvents = [];
  for (var ei = 0; ei < eventsList.length; ei++) {
    var ev = eventsList[ei];
    if (ev.timestamp) {
      var ets = Date.parse(ev.timestamp);
      if (!isNaN(ets) && ets >= currStartMs && ets <= currEndMs) {
        currEvents.push(ev);
      }
    }
  }

  var cohortMap = {};
  var userCohortMap = {};
  for (var cu = 0; cu < currUsers.length; cu++) {
    var usr = currUsers[cu];
    if (!usr.id || !usr.signedUpAt) continue;
    var cMo = usr.signedUpAt.slice(0, 7);
    userCohortMap[usr.id] = cMo;
    if (!cohortMap[cMo]) cohortMap[cMo] = [];
    if (cohortMap[cMo].indexOf(usr.id) === -1) cohortMap[cMo].push(usr.id);
  }

  var activeOffsets = {};
  for (var ce = 0; ce < currEvents.length; ce++) {
    var ceEv = currEvents[ce];
    var uCo = userCohortMap[ceEv.userId];
    if (!uCo || !ceEv.timestamp) continue;
    var eMo = ceEv.timestamp.slice(0, 7);
    var p1 = uCo.split("-");
    var p2 = eMo.split("-");
    var diffMo = (Number(p2[0]) - Number(p1[0])) * 12 + (Number(p2[1]) - Number(p1[1]));
    if (diffMo >= 0) {
      if (!activeOffsets[ceEv.userId]) activeOffsets[ceEv.userId] = {};
      activeOffsets[ceEv.userId][diffMo] = true;
    }
  }

  var cohortKeys = Object.keys(cohortMap).sort();
  var cohortRows = [];
  for (var ck = 0; ck < cohortKeys.length; ck++) {
    var mKey = cohortKeys[ck];
    var memberIds = cohortMap[mKey];
    var counts = [];
    for (var z = 0; z <= maxPeriods; z++) counts.push(0);
    counts[0] = memberIds.length;
    for (var mi = 0; mi < memberIds.length; mi++) {
      var offObj = activeOffsets[memberIds[mi]];
      if (offObj) {
        for (var pIdx = 1; pIdx <= maxPeriods; pIdx++) {
          if (offObj[pIdx]) counts[pIdx] += 1;
        }
      }
    }
    var rates = [];
    for (var rIdx = 0; rIdx < counts.length; rIdx++) {
      rates.push(memberIds.length === 0 ? 0 : Math.round((counts[rIdx] / memberIds.length) * 10000) / 100);
    }
    cohortRows.push({ cohortMonth: mKey, cohortSize: memberIds.length, retainedCounts: counts, retentionRates: rates });
  }

  var weightedCurve = [];
  for (var wp = 0; wp <= maxPeriods; wp++) {
    var totU = 0;
    var totR = 0;
    for (var cr = 0; cr < cohortRows.length; cr++) {
      totU += cohortRows[cr].cohortSize;
      totR += cohortRows[cr].retainedCounts[wp] || 0;
    }
    weightedCurve.push({
      period: wp,
      totalUsers: totU,
      totalRetained: totR,
      weightedRate: totU === 0 ? 0 : Math.round((totR / totU) * 10000) / 100,
    });
  }

  var userEvMap = {};
  for (var fe = 0; fe < currEvents.length; fe++) {
    var feItem = currEvents[fe];
    if (funnelStepNames.indexOf(feItem.name) !== -1 && feItem.userId && feItem.timestamp) {
      var fTs = Date.parse(feItem.timestamp);
      if (!isNaN(fTs)) {
        if (!userEvMap[feItem.userId]) userEvMap[feItem.userId] = [];
        userEvMap[feItem.userId].push({ name: feItem.name, ts: fTs });
      }
    }
  }

  var userLookup = {};
  for (var ul = 0; ul < currUsers.length; ul++) {
    userLookup[currUsers[ul].id] = currUsers[ul];
  }

  var winMs = windowHours ? windowHours * 3600000 : null;
  var stageCounts = [];
  var stageDurs = [];
  for (var sInit = 0; sInit < funnelStepNames.length; sInit++) {
    stageCounts.push(0);
    stageDurs.push([]);
  }
  var segBuckets = {};

  var fUserIds = Object.keys(userEvMap);
  for (var fu = 0; fu < fUserIds.length; fu++) {
    var uid = fUserIds[fu];
    var list = userEvMap[uid];
    list.sort(function (a, b) { return a.ts - b.ts; });
    var matchedTs = [];
    var minTs = -Infinity;
    for (var st = 0; st < funnelStepNames.length; st++) {
      var foundEv = null;
      for (var le = 0; le < list.length; le++) {
        if (list[le].name === funnelStepNames[st] && list[le].ts >= minTs) {
          foundEv = list[le];
          break;
        }
      }
      if (!foundEv) break;
      if (matchedTs.length > 0 && winMs !== null && foundEv.ts - matchedTs[0] > winMs) break;
      matchedTs.push(foundEv.ts);
      minTs = foundEv.ts;
    }
    if (matchedTs.length > 0) {
      for (var mt = 0; mt < matchedTs.length; mt++) {
        stageCounts[mt] += 1;
        if (mt > 0) stageDurs[mt].push((matchedTs[mt] - matchedTs[mt - 1]) / 1000);
      }
      if (segmentProp) {
        var sVal = userLookup[uid] && userLookup[uid][segmentProp] ? userLookup[uid][segmentProp] : "unknown";
        if (!segBuckets[sVal]) {
          segBuckets[sVal] = { counts: Array(funnelStepNames.length).fill(0), durs: funnelStepNames.map(function () { return []; }) };
        }
        for (var smt = 0; smt < matchedTs.length; smt++) {
          segBuckets[sVal].counts[smt] += 1;
          if (smt > 0) segBuckets[sVal].durs[smt].push((matchedTs[smt] - matchedTs[smt - 1]) / 1000);
        }
      }
    }
  }

  var funnelStages = [];
  for (var fs = 0; fs < funnelStepNames.length; fs++) {
    var cnt = stageCounts[fs];
    var pCnt = fs === 0 ? cnt : stageCounts[fs - 1];
    var stepConv = pCnt === 0 ? 0 : Math.round((cnt / pCnt) * 10000) / 100;
    var ovConv = stageCounts[0] === 0 ? 0 : Math.round((cnt / stageCounts[0]) * 10000) / 100;
    var durArr = stageDurs[fs].slice().sort(function (a, b) { return a - b; });
    var med = 0;
    if (durArr.length > 0) {
      var mid = Math.floor(durArr.length / 2);
      med = durArr.length % 2 === 1 ? durArr[mid] : (durArr[mid - 1] + durArr[mid]) / 2;
    }
    funnelStages.push({
      step: funnelStepNames[fs],
      users: cnt,
      dropOffCount: fs === 0 ? 0 : Math.max(0, pCnt - cnt),
      dropOffRate: fs === 0 ? 0 : Math.round((100 - stepConv) * 100) / 100,
      stepConversionRate: stepConv,
      overallConversionRate: ovConv,
      medianSecondsFromPrevious: Math.round(med * 100) / 100,
    });
  }

  var segOutput = {};
  var segNames = Object.keys(segBuckets);
  for (var sn = 0; sn < segNames.length; sn++) {
    var sk = segNames[sn];
    var sb = segBuckets[sk];
    var sStages = [];
    for (var ss = 0; ss < funnelStepNames.length; ss++) {
      var sc = sb.counts[ss];
      var spc = ss === 0 ? sc : sb.counts[ss - 1];
      var sConv = spc === 0 ? 0 : Math.round((sc / spc) * 10000) / 100;
      var sOv = sb.counts[0] === 0 ? 0 : Math.round((sc / sb.counts[0]) * 10000) / 100;
      var sDurs = sb.durs[ss].slice().sort(function (a, b) { return a - b; });
      var sMed = 0;
      if (sDurs.length > 0) {
        var smid = Math.floor(sDurs.length / 2);
        sMed = sDurs.length % 2 === 1 ? sDurs[smid] : (sDurs[smid - 1] + sDurs[smid]) / 2;
      }
      sStages.push({
        step: funnelStepNames[ss],
        users: sc,
        dropOffCount: ss === 0 ? 0 : Math.max(0, spc - sc),
        dropOffRate: ss === 0 ? 0 : Math.round((100 - sConv) * 100) / 100,
        stepConversionRate: sConv,
        overallConversionRate: sOv,
        medianSecondsFromPrevious: Math.round(sMed * 100) / 100,
      });
    }
    var sFirst = sb.counts[0] || 0;
    var sLast = sb.counts[sb.counts.length - 1] || 0;
    segOutput[sk] = {
      overallConversionRate: sFirst === 0 ? 0 : Math.round((sLast / sFirst) * 10000) / 100,
      stages: sStages,
    };
  }

  var startMo = currStartIso.slice(0, 7);
  var endMo = currEndIso.slice(0, 7);
  var sp1 = startMo.split("-");
  var sp2 = endMo.split("-");
  var moCount = (Number(sp2[0]) - Number(sp1[0])) * 12 + (Number(sp2[1]) - Number(sp1[1]));
  var monthSeq = [];
  for (var m = 0; m <= moCount; m++) {
    var totM = Number(sp1[0]) * 12 + (Number(sp1[1]) - 1) + m;
    monthSeq.push(Math.floor(totM / 12) + "-" + String((totM % 12) + 1).padStart(2, "0"));
  }

  var revMonths = [];
  var totalColl = 0;
  var totalChurn = 0;
  for (var rm = 0; rm < monthSeq.length; rm++) {
    var mk = monthSeq[rm];
    var mkParts = mk.split("-");
    var prevTot = Number(mkParts[0]) * 12 + (Number(mkParts[1]) - 1) - 1;
    var prevMk = Math.floor(prevTot / 12) + "-" + String((prevTot % 12) + 1).padStart(2, "0");
    var startMrr = 0;
    var endMrr = 0;
    var newMrr = 0;
    var expMrr = 0;
    var conMrr = 0;
    var chnMrr = 0;
    var actSubs = 0;
    var chnAcc = 0;
    var stAcc = 0;

    for (var si = 0; si < subsList.length; si++) {
      var sub = subsList[si];
      var subStart = sub.startedAt.slice(0, 7);
      var subEnd = sub.endedAt ? sub.endedAt.slice(0, 7) : null;
      var div = sub.billingInterval === "annual" ? 12 : sub.billingInterval === "quarterly" ? 3 : sub.billingInterval === "semiannual" ? 6 : 1;
      var seats = sub.seats ? Math.max(1, Number(sub.seats)) : 1;
      var unit = sub.perSeat ? Number(sub.amount || 0) * seats : Number(sub.amount || 0);
      var disc = 1 - Math.max(0, Math.min(1, Number(sub.discountRate || 0)));
      var baseMrr = Math.round(((unit * disc) / div) * scale * 100) / 100;

      var prevVal = 0;
      if (prevMk >= subStart && (!subEnd || prevMk < subEnd)) {
        prevVal = baseMrr;
        if (sub.mrrHistory) {
          for (var h1 = 0; h1 < sub.mrrHistory.length; h1++) {
            if (sub.mrrHistory[h1].month === prevMk) prevVal = Math.round(sub.mrrHistory[h1].mrr * scale * 100) / 100;
          }
        }
      }
      var currVal = 0;
      if (mk >= subStart && (!subEnd || mk < subEnd)) {
        currVal = baseMrr;
        if (sub.mrrHistory) {
          for (var h2 = 0; h2 < sub.mrrHistory.length; h2++) {
            if (sub.mrrHistory[h2].month === mk) currVal = Math.round(sub.mrrHistory[h2].mrr * scale * 100) / 100;
          }
        }
      }

      startMrr += prevVal;
      endMrr += currVal;
      if (prevVal > 0) stAcc += 1;
      if (currVal > 0) actSubs += 1;
      if (prevVal === 0 && currVal > 0) newMrr += currVal;
      else if (prevVal > 0 && currVal === 0) {
        chnMrr += prevVal;
        chnAcc += 1;
      } else if (currVal > prevVal) expMrr += currVal - prevVal;
      else if (currVal < prevVal) conMrr += prevVal - currVal;
    }

    var billed = 0;
    var collected = 0;
    var refunded = 0;
    for (var ii = 0; ii < invoicesList.length; ii++) {
      var inv = invoicesList[ii];
      if (inv.issuedAt && inv.issuedAt.slice(0, 7) === mk) {
        var amt = Number(inv.amount || 0) * scale;
        billed += amt;
        if (inv.status === "paid") collected += amt;
        else if (inv.status === "refunded") refunded += amt;
      }
    }
    totalColl += collected;
    totalChurn += chnMrr;
    var gChurn = startMrr === 0 ? 0 : Math.round(((chnMrr + conMrr) / startMrr) * 10000) / 100;
    var lChurn = stAcc === 0 ? 0 : Math.round((chnAcc / stAcc) * 10000) / 100;
    var ndr = startMrr === 0 ? 100 : Math.round(((startMrr + expMrr - conMrr - chnMrr) / startMrr) * 10000) / 100;
    revMonths.push({
      month: mk,
      startingMrr: Math.round(startMrr * 100) / 100,
      endingMrr: Math.round(endMrr * 100) / 100,
      netNewMrr: Math.round((endMrr - startMrr) * 100) / 100,
      newMrr: Math.round(newMrr * 100) / 100,
      expansionMrr: Math.round(expMrr * 100) / 100,
      contractionMrr: Math.round(conMrr * 100) / 100,
      churnedMrr: Math.round(chnMrr * 100) / 100,
      arr: Math.round(endMrr * 12 * 100) / 100,
      arpu: actSubs === 0 ? 0 : Math.round((endMrr / actSubs) * 100) / 100,
      activeSubscriptions: actSubs,
      grossMrrChurnRate: gChurn,
      logoChurnRate: lChurn,
      netDollarRetention: ndr,
      billedRevenue: Math.round(billed * 100) / 100,
      collectedRevenue: Math.round(collected * 100) / 100,
      refundedRevenue: Math.round(refunded * 100) / 100,
    });
  }

  var latestRev = revMonths.length > 0 ? revMonths[revMonths.length - 1] : null;
  var currKpis = {
    newSignups: currUsers.length,
    monthOneRetentionRate: weightedCurve[1] ? weightedCurve[1].weightedRate : 0,
    funnelConversionRate: stageCounts[0] === 0 ? 0 : Math.round(((stageCounts[stageCounts.length - 1] || 0) / stageCounts[0]) * 10000) / 100,
    endingMrr: latestRev ? latestRev.endingMrr : 0,
    collectedRevenue: Math.round(totalColl * 100) / 100,
    logoChurnRate: latestRev ? latestRev.logoChurnRate : 0,
    netDollarRetention: latestRev ? latestRev.netDollarRetention : 100,
  };

  var currentBundle = {
    period: { start: currStartIso, end: currEndIso },
    cohortRetention: { maxPeriods: maxPeriods, cohortCount: cohortRows.length, rows: cohortRows, weightedCurve: weightedCurve },
    funnel: {
      stepOrder: funnelStepNames,
      enteredUsers: stageCounts[0] || 0,
      convertedUsers: stageCounts[stageCounts.length - 1] || 0,
      overallConversionRate: currKpis.funnelConversionRate,
      stages: funnelStages,
      segments: segOutput,
    },
    revenue: {
      months: revMonths,
      latestMonth: latestRev,
      totals: {
        collectedRevenue: currKpis.collectedRevenue,
        churnedMrr: Math.round(totalChurn * 100) / 100,
        endingMrr: currKpis.endingMrr,
        endingArr: latestRev ? latestRev.arr : 0,
      },
    },
    kpis: currKpis,
  };

  if (!includePrevPeriod || !prevStartIso || !prevEndIso) {
    return { current: currentBundle, previous: null, periodComparison: null };
  }

  var prevStartMs = Date.parse(prevStartIso);
  var prevEndMs = Date.parse(prevEndIso);
  var prevUsers = usersList.filter(function (x) {
    var t = Date.parse(x.signedUpAt);
    return !isNaN(t) && t >= prevStartMs && t <= prevEndMs;
  });
  var prevEvents = eventsList.filter(function (x) {
    var t = Date.parse(x.timestamp);
    return !isNaN(t) && t >= prevStartMs && t <= prevEndMs;
  });

  var pCohorts = {};
  var pUCohort = {};
  for (var pu = 0; pu < prevUsers.length; pu++) {
    if (prevUsers[pu].id && prevUsers[pu].signedUpAt) {
      var pcm = prevUsers[pu].signedUpAt.slice(0, 7);
      pUCohort[prevUsers[pu].id] = pcm;
      if (!pCohorts[pcm]) pCohorts[pcm] = [];
      pCohorts[pcm].push(prevUsers[pu].id);
    }
  }
  var pAct = {};
  for (var pe = 0; pe < prevEvents.length; pe++) {
    var peItem = prevEvents[pe];
    var pc = pUCohort[peItem.userId];
    if (pc && peItem.timestamp) {
      var pm = peItem.timestamp.slice(0, 7);
      var pp1 = pc.split("-");
      var pp2 = pm.split("-");
      var pd = (Number(pp2[0]) - Number(pp1[0])) * 12 + (Number(pp2[1]) - Number(pp1[1]));
      if (pd === 1) pAct[peItem.userId] = true;
    }
  }
  var pRetainedM1 = 0;
  var pActKeys = Object.keys(pAct);
  for (var pak = 0; pak < pActKeys.length; pak++) pRetainedM1 += 1;
  var pM1Rate = prevUsers.length === 0 ? 0 : Math.round((pRetainedM1 / prevUsers.length) * 10000) / 100;

  var pEvMap = {};
  for (var pfe = 0; pfe < prevEvents.length; pfe++) {
    var pev = prevEvents[pfe];
    if (funnelStepNames.indexOf(pev.name) !== -1 && pev.userId && pev.timestamp) {
      var pts = Date.parse(pev.timestamp);
      if (!isNaN(pts)) {
        if (!pEvMap[pev.userId]) pEvMap[pev.userId] = [];
        pEvMap[pev.userId].push({ name: pev.name, ts: pts });
      }
    }
  }
  var pFirst = 0;
  var pLast = 0;
  var pUids = Object.keys(pEvMap);
  for (var pui = 0; pui < pUids.length; pui++) {
    var pList = pEvMap[pUids[pui]].sort(function (a, b) { return a.ts - b.ts; });
    var pMin = -Infinity;
    var pMatch = [];
    for (var pst = 0; pst < funnelStepNames.length; pst++) {
      var pf = null;
      for (var ple = 0; ple < pList.length; ple++) {
        if (pList[ple].name === funnelStepNames[pst] && pList[ple].ts >= pMin) {
          pf = pList[ple];
          break;
        }
      }
      if (!pf) break;
      if (pMatch.length > 0 && winMs !== null && pf.ts - pMatch[0] > winMs) break;
      pMatch.push(pf.ts);
      pMin = pf.ts;
    }
    if (pMatch.length > 0) pFirst += 1;
    if (pMatch.length === funnelStepNames.length) pLast += 1;
  }
  var pFunnelRate = pFirst === 0 ? 0 : Math.round((pLast / pFirst) * 10000) / 100;

  var pEndMo = prevEndIso.slice(0, 7);
  var pStartMo = prevStartIso.slice(0, 7);
  var pEndMrr = 0;
  var pPrevMrr = 0;
  var pChnMrr = 0;
  var pExpMrr = 0;
  var pConMrr = 0;
  var pStAcc = 0;
  var pChnAcc = 0;
  var pEndParts = pEndMo.split("-");
  var pPrevTot = Number(pEndParts[0]) * 12 + (Number(pEndParts[1]) - 1) - 1;
  var pPrevMk = Math.floor(pPrevTot / 12) + "-" + String((pPrevTot % 12) + 1).padStart(2, "0");

  for (var psi = 0; psi < subsList.length; psi++) {
    var pSub = subsList[psi];
    var pss = pSub.startedAt.slice(0, 7);
    var pse = pSub.endedAt ? pSub.endedAt.slice(0, 7) : null;
    var pdiv = pSub.billingInterval === "annual" ? 12 : pSub.billingInterval === "quarterly" ? 3 : pSub.billingInterval === "semiannual" ? 6 : 1;
    var pseats = pSub.seats ? Math.max(1, Number(pSub.seats)) : 1;
    var punit = pSub.perSeat ? Number(pSub.amount || 0) * pseats : Number(pSub.amount || 0);
    var pdisc = 1 - Math.max(0, Math.min(1, Number(pSub.discountRate || 0)));
    var pBase = Math.round(((punit * pdisc) / pdiv) * scale * 100) / 100;

    var pv = pPrevMk >= pss && (!pse || pPrevMk < pse) ? pBase : 0;
    var cv = pEndMo >= pss && (!pse || pEndMo < pse) ? pBase : 0;
    pPrevMrr += pv;
    pEndMrr += cv;
    if (pv > 0) pStAcc += 1;
    if (pv > 0 && cv === 0) {
      pChnMrr += pv;
      pChnAcc += 1;
    } else if (cv > pv) pExpMrr += cv - pv;
    else if (cv < pv) pConMrr += pv - cv;
  }

  var pColl = 0;
  for (var pii = 0; pii < invoicesList.length; pii++) {
    var pinv = invoicesList[pii];
    if (pinv.issuedAt && pinv.status === "paid") {
      var pimo = pinv.issuedAt.slice(0, 7);
      if (pimo >= pStartMo && pimo <= pEndMo) pColl += Number(pinv.amount || 0) * scale;
    }
  }

  var prevKpis = {
    newSignups: prevUsers.length,
    monthOneRetentionRate: pM1Rate,
    funnelConversionRate: pFunnelRate,
    endingMrr: Math.round(pEndMrr * 100) / 100,
    collectedRevenue: Math.round(pColl * 100) / 100,
    logoChurnRate: pStAcc === 0 ? 0 : Math.round((pChnAcc / pStAcc) * 10000) / 100,
    netDollarRetention: pPrevMrr === 0 ? 100 : Math.round(((pPrevMrr + pExpMrr - pConMrr - pChnMrr) / pPrevMrr) * 10000) / 100,
  };

  var comp = {};
  var kKeys = Object.keys(currKpis);
  for (var ki = 0; ki < kKeys.length; ki++) {
    var kName = kKeys[ki];
    var cvVal = currKpis[kName];
    var pvVal = prevKpis[kName];
    comp[kName] = {
      current: cvVal,
      previous: pvVal,
      absoluteDelta: Math.round((cvVal - pvVal) * 100) / 100,
      percentDelta: pvVal === 0 ? (cvVal === 0 ? 0 : null) : Math.round(((cvVal - pvVal) / Math.abs(pvVal)) * 10000) / 100,
    };
  }

  return {
    current: currentBundle,
    previous: { period: { start: prevStartIso, end: prevEndIso }, kpis: prevKpis },
    periodComparison: comp,
  };
}
