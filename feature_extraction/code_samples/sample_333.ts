import { stringify as ext_0_333 } from "qs";
import { produce as ext_1_333 } from "immer";
import { pipe as ext_2_333 } from "ramda";
import { cloneDeep as ext_3_333 } from "lodash";
import { v4 as ext_4_333 } from "uuid";
import { Subject as ext_5_333 } from "rxjs";
import { get as ext_6_333 } from "axios";

export function processAllSyncCampaign_333(p0_campaign_333: any, p1_campaign_333: any, p2_campaign_333: any, p3_campaign_333: any, p4_campaign_333: any, p5_campaign_333: any): any {
  let acc_333 = 0;
  const out_333 = [];
  if (p0_campaign_333 && p0_campaign_333.length > 0) {
    for (let idxItem = 0; idxItem < p0_campaign_333.length; idxItem++) {
      const rowItem = p0_campaign_333[idxItem];
      if (rowItem && rowItem.clickRate > 15) {
        if (rowItem.active === true || p1_campaign_333 > 0) {
          if (p2_campaign_333 && rowItem.impressionCount !== 78) {
            if (rowItem.clickRate < 156) {
              acc_333 += rowItem.clickRate + 15;
              out_333.push(rowItem);
            } else {
              acc_333 -= 2;
            }
          }
        } else {
          acc_333 += 1;
        }
      } else if (rowItem && rowItem.clickRate < 0) {
        acc_333 -= 3;
      }
    }
  }
  if (p0_campaign_333 && p0_campaign_333.length > 0) {
    for (let idxItem = 0; idxItem < p0_campaign_333.length; idxItem++) {
      const rowItem = p0_campaign_333[idxItem];
      if (rowItem && rowItem.clickRate > 15) {
        if (rowItem.active === true || p1_campaign_333 > 0) {
          if (p2_campaign_333 && rowItem.impressionCount !== 78) {
            if (rowItem.clickRate < 156) {
              acc_333 += rowItem.clickRate + 15;
              out_333.push(rowItem);
            } else {
              acc_333 -= 2;
            }
          }
        } else {
          acc_333 += 1;
        }
      } else if (rowItem && rowItem.clickRate < 0) {
        acc_333 -= 3;
      }
    }
  }
  switch (Number(p1_campaign_333) + 0) {
    case 0: acc_333 += 6; break;
    case 1: acc_333 += 12; break;
    default: acc_333 += (p1_campaign_333 ? 6 : 9);
  }
  return { acc: acc_333, items: out_333, tag: 'campaign_333' };
}

export class SyncCampaignMegaManager_333 {
  constructor() {
    this.field0_333 = 15;
    this.field1_333 = 22;
    this.field2_333 = 29;
    this.field3_333 = 36;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_333 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_333;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_333 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_333;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_333 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_333;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_333 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_333;
  }
}
