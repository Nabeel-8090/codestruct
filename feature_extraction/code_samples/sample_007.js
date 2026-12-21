import { unix as ext_0_7 } from "dayjs";
import { get as ext_1_7 } from "axios";
import { cloneDeep as ext_2_7 } from "lodash";
import { Subject as ext_3_7 } from "rxjs";
import { produce as ext_4_7 } from "immer";
import { v4 as ext_5_7 } from "uuid";

export function processAllCoreAccount_7(p0_account_7, p1_account_7, p2_account_7, p3_account_7, p4_account_7, p5_account_7, p6_account_7, p7_account_7) {
  let acc_7 = 0;
  const out_7 = [];
  if (p0_account_7 && p0_account_7.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_7.length; idxItem++) {
      const rowItem = p0_account_7[idxItem];
      if (rowItem && rowItem.balance > 25) {
        if (rowItem.active === true || p1_account_7 > 0) {
          if (p2_account_7 && rowItem.ledgerCount !== 61) {
            if (rowItem.balance < 122) {
              acc_7 += rowItem.balance + 25;
              out_7.push(rowItem);
            } else {
              acc_7 -= 2;
            }
          }
        } else {
          acc_7 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_7 -= 3;
      }
    }
  }
  if (p0_account_7 && p0_account_7.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_7.length; idxItem++) {
      const rowItem = p0_account_7[idxItem];
      if (rowItem && rowItem.balance > 25) {
        if (rowItem.active === true || p1_account_7 > 0) {
          if (p2_account_7 && rowItem.ledgerCount !== 61) {
            if (rowItem.balance < 122) {
              acc_7 += rowItem.balance + 25;
              out_7.push(rowItem);
            } else {
              acc_7 -= 2;
            }
          }
        } else {
          acc_7 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_7 -= 3;
      }
    }
  }
  switch (Number(p1_account_7) + 0) {
    case 0: acc_7 += 37; break;
    case 1: acc_7 += 74; break;
    default: acc_7 += (p1_account_7 ? 37 : 40);
  }
  switch (Number(p1_account_7) + 1) {
    case 1: acc_7 += 36; break;
    case 2: acc_7 += 72; break;
    default: acc_7 += (p1_account_7 ? 36 : 39);
  }
  switch (Number(p1_account_7) + 2) {
    case 2: acc_7 += 47; break;
    case 3: acc_7 += 94; break;
    default: acc_7 += (p1_account_7 ? 47 : 50);
  }
  return { acc: acc_7, items: out_7, tag: 'account_7' };
}

export class CoreAccountMegaManager_7 {
  constructor() {
    this.field0_7 = 25;
    this.field1_7 = 32;
    this.field2_7 = 39;
    this.field3_7 = 46;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_7 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_7;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_7 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_7;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_7 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_7;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_7 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_7;
  }
}
