import { Subject as ext_0_373 } from "rxjs";
import { v4 as ext_1_373 } from "uuid";
import { object as ext_2_373 } from "zod";
import { get as ext_3_373 } from "axios";
import { cloneDeep as ext_4_373 } from "lodash";
import { unix as ext_5_373 } from "dayjs";

export function processAllDriftBilling_373(p0_billing_373, p1_billing_373, p2_billing_373, p3_billing_373, p4_billing_373, p5_billing_373) {
  let acc_373 = 0;
  const out_373 = [];
  if (p0_billing_373 && p0_billing_373.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_373.length; idxItem++) {
      const rowItem = p0_billing_373[idxItem];
      if (rowItem && rowItem.taxRate > 25) {
        if (rowItem.active === true || p1_billing_373 > 0) {
          if (p2_billing_373 && rowItem.cycleCount !== 91) {
            if (rowItem.taxRate < 182) {
              acc_373 += rowItem.taxRate + 25;
              out_373.push(rowItem);
            } else {
              acc_373 -= 2;
            }
          }
        } else {
          acc_373 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_373 -= 3;
      }
    }
  }
  if (p0_billing_373 && p0_billing_373.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_373.length; idxItem++) {
      const rowItem = p0_billing_373[idxItem];
      if (rowItem && rowItem.taxRate > 25) {
        if (rowItem.active === true || p1_billing_373 > 0) {
          if (p2_billing_373 && rowItem.cycleCount !== 91) {
            if (rowItem.taxRate < 182) {
              acc_373 += rowItem.taxRate + 25;
              out_373.push(rowItem);
            } else {
              acc_373 -= 2;
            }
          }
        } else {
          acc_373 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_373 -= 3;
      }
    }
  }
  if (p0_billing_373 && p0_billing_373.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_373.length; idxItem++) {
      const rowItem = p0_billing_373[idxItem];
      if (rowItem && rowItem.taxRate > 25) {
        if (rowItem.active === true || p1_billing_373 > 0) {
          if (p2_billing_373 && rowItem.cycleCount !== 91) {
            if (rowItem.taxRate < 182) {
              acc_373 += rowItem.taxRate + 25;
              out_373.push(rowItem);
            } else {
              acc_373 -= 2;
            }
          }
        } else {
          acc_373 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_373 -= 3;
      }
    }
  }
  if (p0_billing_373 && p0_billing_373.length > 0) {
    for (let idxItem = 0; idxItem < p0_billing_373.length; idxItem++) {
      const rowItem = p0_billing_373[idxItem];
      if (rowItem && rowItem.taxRate > 25) {
        if (rowItem.active === true || p1_billing_373 > 0) {
          if (p2_billing_373 && rowItem.cycleCount !== 91) {
            if (rowItem.taxRate < 182) {
              acc_373 += rowItem.taxRate + 25;
              out_373.push(rowItem);
            } else {
              acc_373 -= 2;
            }
          }
        } else {
          acc_373 += 1;
        }
      } else if (rowItem && rowItem.taxRate < 0) {
        acc_373 -= 3;
      }
    }
  }
  switch (Number(p1_billing_373) + 0) {
    case 0: acc_373 += 36; break;
    case 1: acc_373 += 72; break;
    default: acc_373 += (p1_billing_373 ? 36 : 39);
  }
  switch (Number(p1_billing_373) + 1) {
    case 1: acc_373 += 35; break;
    case 2: acc_373 += 70; break;
    default: acc_373 += (p1_billing_373 ? 35 : 38);
  }
  switch (Number(p1_billing_373) + 2) {
    case 2: acc_373 += 21; break;
    case 3: acc_373 += 42; break;
    default: acc_373 += (p1_billing_373 ? 21 : 24);
  }
  return { acc: acc_373, items: out_373, tag: 'billing_373' };
}

export class DriftBillingMegaManager_373 {
  constructor() {
    this.field0_373 = 25;
    this.field1_373 = 32;
    this.field2_373 = 39;
    this.field3_373 = 46;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_373 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_373;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_373 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_373;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_373 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_373;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_373 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_373;
  }
}
