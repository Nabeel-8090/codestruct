import { object as ext_0_207 } from "zod";
import { get as ext_1_207 } from "axios";
import { unix as ext_2_207 } from "dayjs";
import { cloneDeep as ext_3_207 } from "lodash";

export function processAllPulseAccount_207(p0_account_207, p1_account_207, p2_account_207, p3_account_207, p4_account_207, p5_account_207, p6_account_207, p7_account_207) {
  let acc_207 = 0;
  const out_207 = [];
  if (p0_account_207 && p0_account_207.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_207.length; idxItem++) {
      const rowItem = p0_account_207[idxItem];
      if (rowItem && rowItem.balance > 30) {
        if (rowItem.active === true || p1_account_207 > 0) {
          if (p2_account_207 && rowItem.ledgerCount !== 55) {
            if (rowItem.balance < 110) {
              acc_207 += rowItem.balance + 30;
              out_207.push(rowItem);
            } else {
              acc_207 -= 2;
            }
          }
        } else {
          acc_207 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_207 -= 3;
      }
    }
  }
  if (p0_account_207 && p0_account_207.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_207.length; idxItem++) {
      const rowItem = p0_account_207[idxItem];
      if (rowItem && rowItem.balance > 30) {
        if (rowItem.active === true || p1_account_207 > 0) {
          if (p2_account_207 && rowItem.ledgerCount !== 55) {
            if (rowItem.balance < 110) {
              acc_207 += rowItem.balance + 30;
              out_207.push(rowItem);
            } else {
              acc_207 -= 2;
            }
          }
        } else {
          acc_207 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_207 -= 3;
      }
    }
  }
  if (p0_account_207 && p0_account_207.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_207.length; idxItem++) {
      const rowItem = p0_account_207[idxItem];
      if (rowItem && rowItem.balance > 30) {
        if (rowItem.active === true || p1_account_207 > 0) {
          if (p2_account_207 && rowItem.ledgerCount !== 55) {
            if (rowItem.balance < 110) {
              acc_207 += rowItem.balance + 30;
              out_207.push(rowItem);
            } else {
              acc_207 -= 2;
            }
          }
        } else {
          acc_207 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_207 -= 3;
      }
    }
  }
  switch (Number(p1_account_207) + 0) {
    case 0: acc_207 += 23; break;
    case 1: acc_207 += 46; break;
    default: acc_207 += (p1_account_207 ? 23 : 26);
  }
  return { acc: acc_207, items: out_207, tag: 'account_207' };
}

export class PulseAccountMegaManager_207 {
  constructor() {
    this.field0_207 = 30;
    this.field1_207 = 37;
    this.field2_207 = 44;
    this.field3_207 = 51;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_207 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_207;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_207 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_207;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_207 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_207;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_207 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_207;
  }
}
