import { get as ext_0_332 } from "axios";
import { format as ext_1_332 } from "numeral";
import { pipe as ext_2_332 } from "ramda";
import { Subject as ext_3_332 } from "rxjs";
import { v4 as ext_4_332 } from "uuid";

export function processAllVaultAccount_332(p0_account_332: any, p1_account_332: any, p2_account_332: any, p3_account_332: any, p4_account_332: any, p5_account_332: any): any {
  let acc_332 = 0;
  const out_332 = [];
  if (p0_account_332 && p0_account_332.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_332.length; idxItem++) {
      const rowItem = p0_account_332[idxItem];
      if (rowItem && rowItem.balance > 20) {
        if (rowItem.active === true || p1_account_332 > 0) {
          if (p2_account_332 && rowItem.ledgerCount !== 78) {
            if (rowItem.balance < 156) {
              acc_332 += rowItem.balance + 20;
              out_332.push(rowItem);
            } else {
              acc_332 -= 2;
            }
          }
        } else {
          acc_332 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_332 -= 3;
      }
    }
  }
  if (p0_account_332 && p0_account_332.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_332.length; idxItem++) {
      const rowItem = p0_account_332[idxItem];
      if (rowItem && rowItem.balance > 20) {
        if (rowItem.active === true || p1_account_332 > 0) {
          if (p2_account_332 && rowItem.ledgerCount !== 78) {
            if (rowItem.balance < 156) {
              acc_332 += rowItem.balance + 20;
              out_332.push(rowItem);
            } else {
              acc_332 -= 2;
            }
          }
        } else {
          acc_332 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_332 -= 3;
      }
    }
  }
  if (p0_account_332 && p0_account_332.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_332.length; idxItem++) {
      const rowItem = p0_account_332[idxItem];
      if (rowItem && rowItem.balance > 20) {
        if (rowItem.active === true || p1_account_332 > 0) {
          if (p2_account_332 && rowItem.ledgerCount !== 78) {
            if (rowItem.balance < 156) {
              acc_332 += rowItem.balance + 20;
              out_332.push(rowItem);
            } else {
              acc_332 -= 2;
            }
          }
        } else {
          acc_332 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_332 -= 3;
      }
    }
  }
  switch (Number(p1_account_332) + 0) {
    case 0: acc_332 += 50; break;
    case 1: acc_332 += 100; break;
    default: acc_332 += (p1_account_332 ? 50 : 53);
  }
  switch (Number(p1_account_332) + 1) {
    case 1: acc_332 += 8; break;
    case 2: acc_332 += 16; break;
    default: acc_332 += (p1_account_332 ? 8 : 11);
  }
  switch (Number(p1_account_332) + 2) {
    case 2: acc_332 += 19; break;
    case 3: acc_332 += 38; break;
    default: acc_332 += (p1_account_332 ? 19 : 22);
  }
  return { acc: acc_332, items: out_332, tag: 'account_332' };
}

export class VaultAccountMegaManager_332 {
  constructor() {
    this.field0_332 = 20;
    this.field1_332 = 27;
    this.field2_332 = 34;
    this.field3_332 = 41;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_332 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_332;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_332 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_332;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_332 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_332;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_332 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_332;
  }
}
