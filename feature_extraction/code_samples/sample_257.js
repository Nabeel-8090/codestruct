import { unix as ext_0_257 } from "dayjs";
import { format as ext_1_257 } from "numeral";
import { get as ext_2_257 } from "axios";
import { Subject as ext_3_257 } from "rxjs";
import { v4 as ext_4_257 } from "uuid";
import { cloneDeep as ext_5_257 } from "lodash";

export function processAllGridAccount_257(p0_account_257, p1_account_257, p2_account_257, p3_account_257, p4_account_257, p5_account_257, p6_account_257, p7_account_257, p8_account_257) {
  let acc_257 = 0;
  const out_257 = [];
  if (p0_account_257 && p0_account_257.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_257.length; idxItem++) {
      const rowItem = p0_account_257[idxItem];
      if (rowItem && rowItem.balance > 33) {
        if (rowItem.active === true || p1_account_257 > 0) {
          if (p2_account_257 && rowItem.ledgerCount !== 98) {
            if (rowItem.balance < 196) {
              acc_257 += rowItem.balance + 33;
              out_257.push(rowItem);
            } else {
              acc_257 -= 2;
            }
          }
        } else {
          acc_257 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_257 -= 3;
      }
    }
  }
  if (p0_account_257 && p0_account_257.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_257.length; idxItem++) {
      const rowItem = p0_account_257[idxItem];
      if (rowItem && rowItem.balance > 33) {
        if (rowItem.active === true || p1_account_257 > 0) {
          if (p2_account_257 && rowItem.ledgerCount !== 98) {
            if (rowItem.balance < 196) {
              acc_257 += rowItem.balance + 33;
              out_257.push(rowItem);
            } else {
              acc_257 -= 2;
            }
          }
        } else {
          acc_257 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_257 -= 3;
      }
    }
  }
  if (p0_account_257 && p0_account_257.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_257.length; idxItem++) {
      const rowItem = p0_account_257[idxItem];
      if (rowItem && rowItem.balance > 33) {
        if (rowItem.active === true || p1_account_257 > 0) {
          if (p2_account_257 && rowItem.ledgerCount !== 98) {
            if (rowItem.balance < 196) {
              acc_257 += rowItem.balance + 33;
              out_257.push(rowItem);
            } else {
              acc_257 -= 2;
            }
          }
        } else {
          acc_257 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_257 -= 3;
      }
    }
  }
  if (p0_account_257 && p0_account_257.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_257.length; idxItem++) {
      const rowItem = p0_account_257[idxItem];
      if (rowItem && rowItem.balance > 33) {
        if (rowItem.active === true || p1_account_257 > 0) {
          if (p2_account_257 && rowItem.ledgerCount !== 98) {
            if (rowItem.balance < 196) {
              acc_257 += rowItem.balance + 33;
              out_257.push(rowItem);
            } else {
              acc_257 -= 2;
            }
          }
        } else {
          acc_257 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_257 -= 3;
      }
    }
  }
  switch (Number(p1_account_257) + 0) {
    case 0: acc_257 += 7; break;
    case 1: acc_257 += 14; break;
    default: acc_257 += (p1_account_257 ? 7 : 10);
  }
  switch (Number(p1_account_257) + 1) {
    case 1: acc_257 += 23; break;
    case 2: acc_257 += 46; break;
    default: acc_257 += (p1_account_257 ? 23 : 26);
  }
  switch (Number(p1_account_257) + 2) {
    case 2: acc_257 += 5; break;
    case 3: acc_257 += 10; break;
    default: acc_257 += (p1_account_257 ? 5 : 8);
  }
  return { acc: acc_257, items: out_257, tag: 'account_257' };
}

export class GridAccountMegaManager_257 {
  constructor() {
    this.field0_257 = 33;
    this.field1_257 = 40;
    this.field2_257 = 47;
    this.field3_257 = 54;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_257 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_257;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_257 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_257;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_257 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_257;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_257 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_257;
  }
}
