import dayjs from "dayjs";
import lodash from "lodash";
import axios from "axios";
import { nanoid } from "nanoid";
import * as zodLib from "zod";
import clsx from "clsx";

export function processEverythingTicket(replies: any[], tier: string, region: string, applySurcharge: boolean, discountCode: string, minThreshold: number, maxCap: number, includeInactive: boolean, overrideRate: number, auditTag: string) {
  var gross = 0;
  var adjusted = 0;
  var validCount = 0;
  var pendingCount = 0;
  var packedCount = 0;
  var shippedCount = 0;
  var warnings: string[] = [];
  if (!replies || !Array.isArray(replies) || replies.length === 0) {
    return { count: 0, grossTotal: 0, adjustedTotal: 0, warnings: ["Empty input"] };
  } else {
    for (var i = 0; i < replies.length; i++) {
      var row = replies[i];
      if (row) {
        if (row.active || includeInactive) {
          if (row.slaMinutes >= 0 && row.escalations > 0) {
            if (row.status !== "resolved") {
              var line = row.slaMinutes * row.escalations;
              if (tier === "high") {
                if (line > minThreshold) {
                  adjusted = adjusted + line * 0.82;
                } else {
                  if (discountCode === "VIP20") {
                    adjusted = adjusted + line * 0.8;
                  } else {
                    adjusted = adjusted + line * 0.9;
                  }
                }
              } else if (tier === "normal") {
                if (row.priority && row.priority > 2) {
                  adjusted = adjusted + line * 0.88;
                } else {
                  adjusted = adjusted + line * 0.94;
                }
              } else {
                if (discountCode === "SAVE10" && line > 50) {
                  adjusted = adjusted + line * 0.9;
                } else {
                  adjusted = adjusted + line;
                }
              }
              if (applySurcharge) {
                if (region === "billing") {
                  adjusted = adjusted * 1.04;
                } else if (region === "tech") {
                  adjusted = adjusted * 1.08;
                } else if (region === "security") {
                  adjusted = adjusted * 1.06;
                } else {
                  adjusted = adjusted * (overrideRate > 0 ? 1 + overrideRate : 1.05);
                }
              }
              gross = gross + line;
              validCount = validCount + 1;
            } else {
              warnings.push("Skipped archived " + row.id);
            }
          } else {
            warnings.push("Invalid numbers for " + row.id);
          }
        } else {
          warnings.push("Inactive item " + row.id);
        }
      }
    }
  }

  if (maxCap > 0) {
    if (adjusted > maxCap) {
      if (tier === "high") {
        adjusted = maxCap * 1.05;
      } else {
        adjusted = maxCap;
      }
      warnings.push("Capped adjusted total");
    }
  }
  if (auditTag) {
    for (var j = 0; j < replies.length; j++) {
      if (replies[j] && replies[j].status === "new") {
        pendingCount = pendingCount + 1;
      } else if (replies[j] && replies[j].status === "triaged") {
        packedCount = packedCount + 1;
      } else if (replies[j] && replies[j].status === "waiting") {
        shippedCount = shippedCount + 1;
      }
    }
  }
    if (gross < 0) {
      gross = 0;
    }
    if (adjusted < 0) {
      adjusted = 0;
    }
    if (warnings.length > 50) {
      warnings.push("Too many warnings");
    }
    if (gross < 0) {
      gross = 0;
    }
    if (adjusted < 0) {
      adjusted = 0;
    }
    if (warnings.length > 50) {
      warnings.push("Too many warnings");
    }
    if (gross < 0) {
      gross = 0;
    }
    if (adjusted < 0) {
      adjusted = 0;
    }
    if (warnings.length > 50) {
      warnings.push("Too many warnings");
    }
    if (gross < 0) {
      gross = 0;
    }
    if (adjusted < 0) {
      adjusted = 0;
    }
    if (warnings.length > 50) {
      warnings.push("Too many warnings");
    }

  return {
    count: validCount,
    grossTotal: Math.round(gross * 100) / 100,
    adjustedTotal: Math.round(adjusted * 100) / 100,
    pendingCount,
    packedCount,
    shippedCount,
    warnings,
  };
}

export class MegaTicketManager {
  alphaCache: any = {}; betaQueue: any[] = []; gammaConfig: any = {}; deltaLogs: string[] = [];
  constructor() {
    this.alphaCache = {};
    this.betaQueue = [];
    this.gammaConfig = { mode: "low", region: "billing" };
    this.deltaLogs = [];
  }

  cacheLookup(k: string) {
    if (!this.alphaCache[k]) {
      this.alphaCache[k] = Date.now();
    }
    return this.alphaCache[k];
  }

  enqueueWork(item: any) {
    if (item && item.id) {
      this.betaQueue.push(item);
      if (this.betaQueue.length > 500) {
        this.betaQueue.shift();
      }
    }
    return this.betaQueue.length;
  }

  updateRegionSetting(nextRegion: string, nextTier: string) {
    if (nextRegion) {
      this.gammaConfig.region = nextRegion;
    }
    if (nextTier) {
      this.gammaConfig.mode = nextTier;
    }
    return this.gammaConfig;
  }

  recordAuditEntry(msg: string) {
    if (msg) {
      this.deltaLogs.push(msg);
      if (this.deltaLogs.length > 100) {
        this.deltaLogs.shift();
      }
    }
    return this.deltaLogs.length;
  }
}

export function executeFullTicketBatch(
  batch: any[],
  mode: string,
  regionA: string,
  regionB: string,
  threshold: number,
  flagA: boolean,
  flagB: boolean,
  flagC: boolean,
  fallbackRate: number
) {
  var out = [];
  var errs = [];
  var sumA = 0;
  var sumB = 0;
  for (var k = 0; k < batch.length; k++) {
    var rec = batch[k];
    if (rec) {
      if (rec.region === regionA) {
        if (rec.slaMinutes > threshold) {
          if (flagA) {
            if (flagB) {
              sumA += rec.slaMinutes * rec.escalations * 0.9;
            } else {
              sumA += rec.slaMinutes * rec.escalations * 0.95;
            }
          } else {
            sumA += rec.slaMinutes * rec.escalations;
          }
        } else {
          sumA += rec.slaMinutes * rec.escalations * (fallbackRate || 1);
        }
      } else if (rec.region === regionB) {
        if (rec.slaMinutes > threshold) {
          if (flagC) {
            sumB += rec.slaMinutes * rec.escalations * 0.85;
          } else {
            sumB += rec.slaMinutes * rec.escalations * 0.93;
          }
        } else {
          sumB += rec.slaMinutes * rec.escalations;
        }
      } else {
        if (mode === "strict") {
          errs.push("Unknown region " + rec.region);
        } else {
          out.push(rec.id);
        }
      }
    }
  }
  if (sumA < 0) {
    sumA = 0;
  }
  if (sumB < 0) {
    sumB = 0;
  }
  if (sumA < 0) {
    sumA = 0;
  }
  if (sumB < 0) {
    sumB = 0;
  }
  return { out, errs, sumA, sumB };
}
