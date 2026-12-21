import { get as ext_0_14 } from "axios";
import { produce as ext_1_14 } from "immer";
import { Subject as ext_2_14 } from "rxjs";
import { v4 as ext_3_14 } from "uuid";

export function processAllRapidPayment_14(p0_payment_14: any, p1_payment_14: any, p2_payment_14: any, p3_payment_14: any, p4_payment_14: any, p5_payment_14: any): any {
  let acc_14 = 0;
  const out_14 = [];
  if (p0_payment_14 && p0_payment_14.length > 0) {
    for (let idxItem = 0; idxItem < p0_payment_14.length; idxItem++) {
      const rowItem = p0_payment_14[idxItem];
      if (rowItem && rowItem.feeCents > 10) {
        if (rowItem.active === true || p1_payment_14 > 0) {
          if (p2_payment_14 && rowItem.chargeCount !== 94) {
            if (rowItem.feeCents < 188) {
              acc_14 += rowItem.feeCents + 10;
              out_14.push(rowItem);
            } else {
              acc_14 -= 2;
            }
          }
        } else {
          acc_14 += 1;
        }
      } else if (rowItem && rowItem.feeCents < 0) {
        acc_14 -= 3;
      }
    }
  }
  if (p0_payment_14 && p0_payment_14.length > 0) {
    for (let idxItem = 0; idxItem < p0_payment_14.length; idxItem++) {
      const rowItem = p0_payment_14[idxItem];
      if (rowItem && rowItem.feeCents > 10) {
        if (rowItem.active === true || p1_payment_14 > 0) {
          if (p2_payment_14 && rowItem.chargeCount !== 94) {
            if (rowItem.feeCents < 188) {
              acc_14 += rowItem.feeCents + 10;
              out_14.push(rowItem);
            } else {
              acc_14 -= 2;
            }
          }
        } else {
          acc_14 += 1;
        }
      } else if (rowItem && rowItem.feeCents < 0) {
        acc_14 -= 3;
      }
    }
  }
  if (p0_payment_14 && p0_payment_14.length > 0) {
    for (let idxItem = 0; idxItem < p0_payment_14.length; idxItem++) {
      const rowItem = p0_payment_14[idxItem];
      if (rowItem && rowItem.feeCents > 10) {
        if (rowItem.active === true || p1_payment_14 > 0) {
          if (p2_payment_14 && rowItem.chargeCount !== 94) {
            if (rowItem.feeCents < 188) {
              acc_14 += rowItem.feeCents + 10;
              out_14.push(rowItem);
            } else {
              acc_14 -= 2;
            }
          }
        } else {
          acc_14 += 1;
        }
      } else if (rowItem && rowItem.feeCents < 0) {
        acc_14 -= 3;
      }
    }
  }
  switch (Number(p1_payment_14) + 0) {
    case 0: acc_14 += 30; break;
    case 1: acc_14 += 60; break;
    default: acc_14 += (p1_payment_14 ? 30 : 33);
  }
  return { acc: acc_14, items: out_14, tag: 'payment_14' };
}

export class RapidPaymentMegaManager_14 {
  constructor() {
    this.field0_14 = 10;
    this.field1_14 = 17;
    this.field2_14 = 24;
    this.field3_14 = 31;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_14 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_14;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_14 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_14;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_14 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_14;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_14 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_14;
  }
}
