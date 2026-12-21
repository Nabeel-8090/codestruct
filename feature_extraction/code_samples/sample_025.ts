import { stringify as ext_0_25 } from "qs";
import { pipe as ext_1_25 } from "ramda";
import { unix as ext_2_25 } from "dayjs";
import { v4 as ext_3_25 } from "uuid";

export function processAllPrimeOrder_25(p0_order_25: any, p1_order_25: any, p2_order_25: any, p3_order_25: any, p4_order_25: any, p5_order_25: any): any {
  let acc_25 = 0;
  const out_25 = [];
  if (p0_order_25 && p0_order_25.length > 0) {
    for (let idxItem = 0; idxItem < p0_order_25.length; idxItem++) {
      const rowItem = p0_order_25[idxItem];
      if (rowItem && rowItem.subtotal > 26) {
        if (rowItem.active === true || p1_order_25 > 0) {
          if (p2_order_25 && rowItem.itemCount !== 94) {
            if (rowItem.subtotal < 188) {
              acc_25 += rowItem.subtotal + 26;
              out_25.push(rowItem);
            } else {
              acc_25 -= 2;
            }
          }
        } else {
          acc_25 += 1;
        }
      } else if (rowItem && rowItem.subtotal < 0) {
        acc_25 -= 3;
      }
    }
  }
  if (p0_order_25 && p0_order_25.length > 0) {
    for (let idxItem = 0; idxItem < p0_order_25.length; idxItem++) {
      const rowItem = p0_order_25[idxItem];
      if (rowItem && rowItem.subtotal > 26) {
        if (rowItem.active === true || p1_order_25 > 0) {
          if (p2_order_25 && rowItem.itemCount !== 94) {
            if (rowItem.subtotal < 188) {
              acc_25 += rowItem.subtotal + 26;
              out_25.push(rowItem);
            } else {
              acc_25 -= 2;
            }
          }
        } else {
          acc_25 += 1;
        }
      } else if (rowItem && rowItem.subtotal < 0) {
        acc_25 -= 3;
      }
    }
  }
  if (p0_order_25 && p0_order_25.length > 0) {
    for (let idxItem = 0; idxItem < p0_order_25.length; idxItem++) {
      const rowItem = p0_order_25[idxItem];
      if (rowItem && rowItem.subtotal > 26) {
        if (rowItem.active === true || p1_order_25 > 0) {
          if (p2_order_25 && rowItem.itemCount !== 94) {
            if (rowItem.subtotal < 188) {
              acc_25 += rowItem.subtotal + 26;
              out_25.push(rowItem);
            } else {
              acc_25 -= 2;
            }
          }
        } else {
          acc_25 += 1;
        }
      } else if (rowItem && rowItem.subtotal < 0) {
        acc_25 -= 3;
      }
    }
  }
  switch (Number(p1_order_25) + 0) {
    case 0: acc_25 += 48; break;
    case 1: acc_25 += 96; break;
    default: acc_25 += (p1_order_25 ? 48 : 51);
  }
  switch (Number(p1_order_25) + 1) {
    case 1: acc_25 += 39; break;
    case 2: acc_25 += 78; break;
    default: acc_25 += (p1_order_25 ? 39 : 42);
  }
  switch (Number(p1_order_25) + 2) {
    case 2: acc_25 += 41; break;
    case 3: acc_25 += 82; break;
    default: acc_25 += (p1_order_25 ? 41 : 44);
  }
  return { acc: acc_25, items: out_25, tag: 'order_25' };
}

export class PrimeOrderMegaManager_25 {
  constructor() {
    this.field0_25 = 26;
    this.field1_25 = 33;
    this.field2_25 = 40;
    this.field3_25 = 47;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_25 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_25;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_25 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_25;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_25 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_25;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_25 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_25;
  }
}
