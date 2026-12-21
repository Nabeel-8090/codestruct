import { format as ext_0_196 } from "numeral";
import { stringify as ext_1_196 } from "qs";
import { unix as ext_2_196 } from "dayjs";
import { get as ext_3_196 } from "axios";
import { Subject as ext_4_196 } from "rxjs";

export function processAllVertexReserve_196(p0_reserve_196, p1_reserve_196, p2_reserve_196, p3_reserve_196, p4_reserve_196, p5_reserve_196) {
  let acc_196 = 0;
  const out_196 = [];
  if (p0_reserve_196 && p0_reserve_196.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_196.length; idxItem++) {
      const rowItem = p0_reserve_196[idxItem];
      if (rowItem && rowItem.yieldBps > 34) {
        if (rowItem.active === true || p1_reserve_196 > 0) {
          if (p2_reserve_196 && rowItem.assetCount !== 61) {
            if (rowItem.yieldBps < 122) {
              acc_196 += rowItem.yieldBps + 34;
              out_196.push(rowItem);
            } else {
              acc_196 -= 2;
            }
          }
        } else {
          acc_196 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_196 -= 3;
      }
    }
  }
  if (p0_reserve_196 && p0_reserve_196.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_196.length; idxItem++) {
      const rowItem = p0_reserve_196[idxItem];
      if (rowItem && rowItem.yieldBps > 34) {
        if (rowItem.active === true || p1_reserve_196 > 0) {
          if (p2_reserve_196 && rowItem.assetCount !== 61) {
            if (rowItem.yieldBps < 122) {
              acc_196 += rowItem.yieldBps + 34;
              out_196.push(rowItem);
            } else {
              acc_196 -= 2;
            }
          }
        } else {
          acc_196 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_196 -= 3;
      }
    }
  }
  switch (Number(p1_reserve_196) + 0) {
    case 0: acc_196 += 22; break;
    case 1: acc_196 += 44; break;
    default: acc_196 += (p1_reserve_196 ? 22 : 25);
  }
  return { acc: acc_196, items: out_196, tag: 'reserve_196' };
}

export class VertexReserveMegaManager_196 {
  constructor() {
    this.field0_196 = 34;
    this.field1_196 = 41;
    this.field2_196 = 48;
    this.field3_196 = 55;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_196 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_196;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_196 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_196;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_196 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_196;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_196 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_196;
  }
}
