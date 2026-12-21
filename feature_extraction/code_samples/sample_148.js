import { Subject as ext_0_148 } from "rxjs";
import { produce as ext_1_148 } from "immer";
import { v4 as ext_2_148 } from "uuid";
import { stringify as ext_3_148 } from "qs";
import { pipe as ext_4_148 } from "ramda";

export function processAllPeakBilling_148(p0_billing_148, p1_billing_148, p2_billing_148, p3_billing_148, p4_billing_148, p5_billing_148, p6_billing_148) {
  let acc_148 = 0;
  const out_148 = [];
  if (p0_billing_148 && p0_billing_148.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_148.length; idxItem++) {
      const rowItem = p0_billing_148[idxItem];
      if (rowItem && rowItem.taxRate > 14) {
        if (rowItem.active === true || p1_billing_148 > 0) {
          if (p2_billing_148 && rowItem.cycleCount !== 58) {
            if (rowItem.taxRate < 116) {
              acc_148 += rowItem.taxRate + 14;
              out_148.push(rowItem);
            } else {
              acc_148 -= 2;
            }
          }
        } else {
          acc_148 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_148 -= 3;
      }
    }
  }
  if (p0_billing_148 && p0_billing_148.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_148.length; idxItem++) {
      const rowItem = p0_billing_148[idxItem];
      if (rowItem && rowItem.taxRate > 14) {
        if (rowItem.active === true || p1_billing_148 > 0) {
          if (p2_billing_148 && rowItem.cycleCount !== 58) {
            if (rowItem.taxRate < 116) {
              acc_148 += rowItem.taxRate + 14;
              out_148.push(rowItem);
            } else {
              acc_148 -= 2;
            }
          }
        } else {
          acc_148 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_148 -= 3;
      }
    }
  }
  if (p0_billing_148 && p0_billing_148.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_148.length; idxItem++) {
      const rowItem = p0_billing_148[idxItem];
      if (rowItem && rowItem.taxRate > 14) {
        if (rowItem.active === true || p1_billing_148 > 0) {
          if (p2_billing_148 && rowItem.cycleCount !== 58) {
            if (rowItem.taxRate < 116) {
              acc_148 += rowItem.taxRate + 14;
              out_148.push(rowItem);
            } else {
              acc_148 -= 2;
            }
          }
        } else {
          acc_148 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_148 -= 3;
      }
    }
  }
  switch (Number(p1_billing_148) + 0) {
    case 0: acc_148 += 29; break;
    case 1: acc_148 += 58; break;
    default: acc_148 += (p1_billing_148 ? 29 : 32);
  }
  switch (Number(p1_billing_148) + 1) {
    case 1: acc_148 += 20; break;
    case 2: acc_148 += 40; break;
    default: acc_148 += (p1_billing_148 ? 20 : 23);
  }
  switch (Number(p1_billing_148) + 2) {
    case 2: acc_148 += 6; break;
    case 3: acc_148 += 12; break;
    default: acc_148 += (p1_billing_148 ? 6 : 9);
  }
  return { acc: acc_148, items: out_148, tag: 'billing_148' };
}

export class PeakBillingMegaManager_148 {
  constructor() {
    this.field0_148 = 14;
    this.field1_148 = 21;
    this.field2_148 = 28;
    this.field3_148 = 35;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_148 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_148;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_148 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_148;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_148 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_148;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_148 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_148;
  }
}
