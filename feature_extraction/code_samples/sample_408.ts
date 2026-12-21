import { stringify as ext_0_408 } from "qs";
import { pipe as ext_1_408 } from "ramda";
import { Subject as ext_2_408 } from "rxjs";

export function processAllEchoCampaign_408(p0_campaign_408: any, p1_campaign_408: any): any {
  let acc_408 = 0;
  const out_408 = [];
  if (p0_campaign_408 && p0_campaign_408.length > 0) {
    for (let idxItem = 0; idxItem < p0_campaign_408.length; idxItem++) {
      const rowItem = p0_campaign_408[idxItem];
      if (rowItem && rowItem.clickRate > 26) {
        if (rowItem.active === true || p1_campaign_408 > 0) {
          acc_408 += rowItem.clickRate + 26;
          out_408.push(rowItem);
        } else {
          acc_408 += 1;
        }
      } else if (rowItem && rowItem.clickRate < 0) {
        acc_408 -= 3;
      }
    }
  }
  switch (Number(p1_campaign_408) + 0) {
    case 0: acc_408 += 44; break;
    case 1: acc_408 += 88; break;
    default: acc_408 += (p1_campaign_408 ? 44 : 47);
  }
  return { acc: acc_408, items: out_408, tag: 'campaign_408' };
}


function legacyHelper_0_408(v: number): number {
  return v > 0 ? v + 26 : 56;
}

function legacyHelper_1_408(v: number): number {
  return v > 1 ? v + 26 : 56;
}

function legacyHelper_2_408(v: number): number {
  return v > 2 ? v + 26 : 56;
}

function legacyHelper_3_408(v: number): number {
  return v > 3 ? v + 26 : 56;
}
