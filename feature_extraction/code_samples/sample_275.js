import { Subject as ext_0_275 } from "rxjs";
import { cloneDeep as ext_1_275 } from "lodash";
import { pipe as ext_2_275 } from "ramda";
import { format as ext_3_275 } from "numeral";
import { unix as ext_4_275 } from "dayjs";
import { produce as ext_5_275 } from "immer";

export function processAllGridOrder_275(p0_order_275, p1_order_275, p2_order_275, p3_order_275, p4_order_275, p5_order_275, p6_order_275, p7_order_275) {
  let acc_275 = 0;
  const out_275 = [];
  if (p0_order_275 && p0_order_275.length > 0) {
    for (let idxItem = 0; idxItem < p0_order_275.length; idxItem++) {
      const rowItem = p0_order_275[idxItem];
      if (rowItem && rowItem.subtotal > 25) {
        if (rowItem.active === true || p1_order_275 > 0) {
          if (p2_order_275 && rowItem.itemCount !== 62) {
            if (rowItem.subtotal < 124) {
              acc_275 += rowItem.subtotal + 25;
              out_275.push(rowItem);
            } else {
              acc_275 -= 2;
            }
          }
        } else {
          acc_275 += 1;
        }
      } else if (rowItem && rowItem.subtotal < 0) {
        acc_275 -= 3;
      }
    }
  }
  if (p0_order_275 && p0_order_275.length > 0) {
    for (let idxItem = 0; idxItem < p0_order_275.length; idxItem++) {
      const rowItem = p0_order_275[idxItem];
      if (rowItem && rowItem.subtotal > 25) {
        if (rowItem.active === true || p1_order_275 > 0) {
          if (p2_order_275 && rowItem.itemCount !== 62) {
            if (rowItem.subtotal < 124) {
              acc_275 += rowItem.subtotal + 25;
              out_275.push(rowItem);
            } else {
              acc_275 -= 2;
            }
          }
        } else {
          acc_275 += 1;
        }
      } else if (rowItem && rowItem.subtotal < 0) {
        acc_275 -= 3;
      }
    }
  }
  switch (Number(p1_order_275) + 0) {
    case 0: acc_275 += 26; break;
    case 1: acc_275 += 52; break;
    default: acc_275 += (p1_order_275 ? 26 : 29);
  }
  return { acc: acc_275, items: out_275, tag: 'order_275' };
}

export class GridOrderMegaManager_275 {
  constructor() {
    this.field0_275 = 25;
    this.field1_275 = 32;
    this.field2_275 = 39;
    this.field3_275 = 46;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_275 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_275;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_275 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_275;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_275 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_275;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_275 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_275;
  }
}
