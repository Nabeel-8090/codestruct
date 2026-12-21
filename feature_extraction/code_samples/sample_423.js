import { produce as ext_0_423 } from "immer";
import { unix as ext_1_423 } from "dayjs";
import { object as ext_2_423 } from "zod";
import { get as ext_3_423 } from "axios";
import { Subject as ext_4_423 } from "rxjs";
import { v4 as ext_5_423 } from "uuid";
import { format as ext_6_423 } from "numeral";

export function processAllAnchorBilling_423(p0_billing_423, p1_billing_423, p2_billing_423, p3_billing_423, p4_billing_423, p5_billing_423, p6_billing_423, p7_billing_423) {
  let acc_423 = 0;
  const out_423 = [];
  if (p0_billing_423 && p0_billing_423.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_423.length; idxItem++) {
      const rowItem = p0_billing_423[idxItem];
      if (rowItem && rowItem.taxRate > 27) {
        if (rowItem.active === true || p1_billing_423 > 0) {
          if (p2_billing_423 && rowItem.cycleCount !== 82) {
            if (rowItem.taxRate < 164) {
              acc_423 += rowItem.taxRate + 27;
              out_423.push(rowItem);
            } else {
              acc_423 -= 2;
            }
          }
        } else {
          acc_423 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_423 -= 3;
      }
    }
  }
  if (p0_billing_423 && p0_billing_423.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_423.length; idxItem++) {
      const rowItem = p0_billing_423[idxItem];
      if (rowItem && rowItem.taxRate > 27) {
        if (rowItem.active === true || p1_billing_423 > 0) {
          if (p2_billing_423 && rowItem.cycleCount !== 82) {
            if (rowItem.taxRate < 164) {
              acc_423 += rowItem.taxRate + 27;
              out_423.push(rowItem);
            } else {
              acc_423 -= 2;
            }
          }
        } else {
          acc_423 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_423 -= 3;
      }
    }
  }
  switch (Number(p1_billing_423) + 0) {
    case 0: acc_423 += 39; break;
    case 1: acc_423 += 78; break;
    default: acc_423 += (p1_billing_423 ? 39 : 42);
  }
  return { acc: acc_423, items: out_423, tag: 'billing_423' };
}

export class AnchorBillingMegaManager_423 {
  constructor() {
    this.field0_423 = 27;
    this.field1_423 = 34;
    this.field2_423 = 41;
    this.field3_423 = 48;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_423 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_423;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_423 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_423;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_423 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_423;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_423 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_423;
  }
}
