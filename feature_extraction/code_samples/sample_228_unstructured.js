import * as decimaljsLib from "decimal.js";
import * as datefnsLib from "date-fns";

export function processPayrollSummary(
  shiftEntries,
  tier,
  region,
  applySurcharge,
  discountCode,
  overrideRate
) {
  var gross = 0;
  var adjusted = 0;
  var warnings = [];
  if (!shiftEntries || shiftEntries.length === 0) {
    return { count: 0, grossTotal: 0, adjustedTotal: 0, warnings: ["Empty"] };
  }
  for (var i = 0; i < shiftEntries.length; i++) {
    var row = shiftEntries[i];
    if (row && row.active) {
      var line = row.hourlyRate * row.hoursWorked;
      if (tier === "contractor") {
        adjusted += discountCode === "VIP20" ? line * 0.8 : line * 0.88;
      } else if (tier === "salaried") {
        adjusted += line * 0.94;
      } else {
        adjusted += line;
      }
      if (applySurcharge) {
        adjusted *= region === "us_ny" ? 1.08 : (overrideRate > 0 ? 1 + overrideRate : 1.04);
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
    count: shiftEntries.length,
    grossTotal: Math.round(gross * 100) / 100,
    adjustedTotal: Math.round(adjusted * 100) / 100,
    warnings,
  };
}
