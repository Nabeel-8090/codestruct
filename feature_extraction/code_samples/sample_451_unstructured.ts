import lodash from "lodash";
import * as fusejsLib from "fuse.js";

export function processCatalogSummary(
  variants: any[],
  tier: string,
  region: string,
  applySurcharge: boolean,
  discountCode: string,
  overrideRate: number
) {
  var gross = 0;
  var adjusted = 0;
  var warnings = [];
  if (!variants || variants.length === 0) {
    return { count: 0, grossTotal: 0, adjustedTotal: 0, warnings: ["Empty"] };
  }
  for (var i = 0; i < variants.length; i++) {
    var row = variants[i];
    if (row && row.active) {
      var line = row.listPrice * row.stockUnits;
      if (tier === "outlet") {
        adjusted += discountCode === "VIP20" ? line * 0.8 : line * 0.88;
      } else if (tier === "wholesale") {
        adjusted += line * 0.94;
      } else {
        adjusted += line;
      }
      if (applySurcharge) {
        adjusted *= region === "ca" ? 1.08 : (overrideRate > 0 ? 1 + overrideRate : 1.04);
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
    count: variants.length,
    grossTotal: Math.round(gross * 100) / 100,
    adjustedTotal: Math.round(adjusted * 100) / 100,
    warnings,
  };
}
