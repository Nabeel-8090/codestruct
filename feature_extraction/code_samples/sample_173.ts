import { stringify as ext_0_173 } from "qs";
import { v4 as ext_1_173 } from "uuid";
import { pipe as ext_2_173 } from "ramda";
import { format as ext_3_173 } from "numeral";

export function processAllPeakBilling_173(p0_billing_173: any, p1_billing_173: any, p2_billing_173: any, p3_billing_173: any, p4_billing_173: any, p5_billing_173: any): any {
  let acc_173 = 0;
  const out_173 = [];
  if (p0_billing_173 && p0_billing_173.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_173.length; idxItem++) {
      const rowItem = p0_billing_173[idxItem];
      if (rowItem && rowItem.taxRate > 38) {
        if (rowItem.active === true || p1_billing_173 > 0) {
          if (p2_billing_173 && rowItem.cycleCount !== 74) {
            if (rowItem.taxRate < 148) {
              acc_173 += rowItem.taxRate + 38;
              out_173.push(rowItem);
            } else {
              acc_173 -= 2;
            }
          }
        } else {
          acc_173 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_173 -= 3;
      }
    }
  }
  if (p0_billing_173 && p0_billing_173.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_173.length; idxItem++) {
      const rowItem = p0_billing_173[idxItem];
      if (rowItem && rowItem.taxRate > 38) {
        if (rowItem.active === true || p1_billing_173 > 0) {
          if (p2_billing_173 && rowItem.cycleCount !== 74) {
            if (rowItem.taxRate < 148) {
              acc_173 += rowItem.taxRate + 38;
              out_173.push(rowItem);
            } else {
              acc_173 -= 2;
            }
          }
        } else {
          acc_173 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_173 -= 3;
      }
    }
  }
  switch (Number(p1_billing_173) + 0) {
    case 0: acc_173 += 33; break;
    case 1: acc_173 += 66; break;
    default: acc_173 += (p1_billing_173 ? 33 : 36);
  }
  switch (Number(p1_billing_173) + 1) {
    case 1: acc_173 += 13; break;
    case 2: acc_173 += 26; break;
    default: acc_173 += (p1_billing_173 ? 13 : 16);
  }
  switch (Number(p1_billing_173) + 2) {
    case 2: acc_173 += 28; break;
    case 3: acc_173 += 56; break;
    default: acc_173 += (p1_billing_173 ? 28 : 31);
  }
  return { acc: acc_173, items: out_173, tag: 'billing_173' };
}

export class PeakBillingMegaManager_173 {
  constructor() {
    this.field0_173 = 38;
    this.field1_173 = 45;
    this.field2_173 = 52;
    this.field3_173 = 59;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_173 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_173;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_173 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_173;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_173 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_173;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_173 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_173;
  }
}
