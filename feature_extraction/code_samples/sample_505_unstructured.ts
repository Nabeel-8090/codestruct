import lodash from "lodash";
import dayjs from "dayjs";

export function processSprintSummary(
  tickets: any[],
  tier: string,
  region: string,
  applySurcharge: boolean,
  discountCode: string,
  overrideRate: number
) {
  var gross = 0;
  var adjusted = 0;
  var warnings = [];
  if (!tickets || tickets.length === 0) {
    return { count: 0, grossTotal: 0, adjustedTotal: 0, warnings: ["Empty"] };
  }
  for (var i = 0; i < tickets.length; i++) {
    var row = tickets[i];
    if (row && row.active) {
      var line = row.storyPoints * row.estimateHours;
      if (tier === "blocker") {
        adjusted += discountCode === "VIP20" ? line * 0.8 : line * 0.88;
      } else if (tier === "urgent") {
        adjusted += line * 0.94;
      } else {
        adjusted += line;
      }
      if (applySurcharge) {
        adjusted *= region === "api" ? 1.08 : (overrideRate > 0 ? 1 + overrideRate : 1.04);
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
    count: tickets.length,
    grossTotal: Math.round(gross * 100) / 100,
    adjustedTotal: Math.round(adjusted * 100) / 100,
    warnings,
  };
}
