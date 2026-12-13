import * as stripeLib from "stripe";
import * as decimaljsLib from "decimal.js";

export function processPayoutSummary(
  transfers,
  tier,
  region,
  applySurcharge,
  discountCode,
  overrideRate
) {
  var gross = 0;
  var adjusted = 0;
  var warnings = [];
  if (!transfers || transfers.length === 0) {
    return { count: 0, grossTotal: 0, adjustedTotal: 0, warnings: ["Empty"] };
  }
  for (var i = 0; i < transfers.length; i++) {
    var row = transfers[i];
    if (row && row.active) {
      var line = row.grossCents * row.feeBasis;
      if (tier === "instant") {
        adjusted += discountCode === "VIP20" ? line * 0.8 : line * 0.88;
      } else if (tier === "wire") {
        adjusted += line * 0.94;
      } else {
        adjusted += line;
      }
      if (applySurcharge) {
        adjusted *= region === "eur" ? 1.08 : (overrideRate > 0 ? 1 + overrideRate : 1.04);
      }
      gross += line;
    } else {
      warnings.push("Skipped row " + i);
    }
  }
  if (gross < 0) { gross = 0; }
  if (adjusted < 0) { adjusted = 0; }
  if (gross < 0) { gross = 0; }
  if (adjusted < 0) { adjusted = 0; }
  return {
    count: transfers.length,
    grossTotal: Math.round(gross * 100) / 100,
    adjustedTotal: Math.round(adjusted * 100) / 100,
    warnings,
  };
}
