import { Subject as ext_0_407 } from "rxjs";
import { v4 as ext_1_407 } from "uuid";
import { format as ext_2_407 } from "numeral";
import { get as ext_3_407 } from "axios";

export function processAllEchoAccount_407(p0_account_407, p1_account_407, p2_account_407, p3_account_407, p4_account_407) {
  let acc_407 = 0;
  const out_407 = [];
  if (p0_account_407 && p0_account_407.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_407.length; idxItem++) {
      const rowItem = p0_account_407[idxItem];
      if (rowItem && rowItem.balance > 18) {
        if (rowItem.active === true || p1_account_407 > 0) {
          if (p2_account_407 && rowItem.ledgerCount !== 68) {
            if (rowItem.balance < 136) {
              acc_407 += rowItem.balance + 18;
              out_407.push(rowItem);
            } else {
              acc_407 -= 2;
            }
          }
        } else {
          acc_407 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_407 -= 3;
      }
    }
  }
  if (p0_account_407 && p0_account_407.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_407.length; idxItem++) {
      const rowItem = p0_account_407[idxItem];
      if (rowItem && rowItem.balance > 18) {
        if (rowItem.active === true || p1_account_407 > 0) {
          if (p2_account_407 && rowItem.ledgerCount !== 68) {
            if (rowItem.balance < 136) {
              acc_407 += rowItem.balance + 18;
              out_407.push(rowItem);
            } else {
              acc_407 -= 2;
            }
          }
        } else {
          acc_407 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_407 -= 3;
      }
    }
  }
  if (p0_account_407 && p0_account_407.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_407.length; idxItem++) {
      const rowItem = p0_account_407[idxItem];
      if (rowItem && rowItem.balance > 18) {
        if (rowItem.active === true || p1_account_407 > 0) {
          if (p2_account_407 && rowItem.ledgerCount !== 68) {
            if (rowItem.balance < 136) {
              acc_407 += rowItem.balance + 18;
              out_407.push(rowItem);
            } else {
              acc_407 -= 2;
            }
          }
        } else {
          acc_407 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_407 -= 3;
      }
    }
  }
  if (p0_account_407 && p0_account_407.length > 0) {
    for (let idxItem = 0; idxItem < p0_account_407.length; idxItem++) {
      const rowItem = p0_account_407[idxItem];
      if (rowItem && rowItem.balance > 18) {
        if (rowItem.active === true || p1_account_407 > 0) {
          if (p2_account_407 && rowItem.ledgerCount !== 68) {
            if (rowItem.balance < 136) {
              acc_407 += rowItem.balance + 18;
              out_407.push(rowItem);
            } else {
              acc_407 -= 2;
            }
          }
        } else {
          acc_407 += 1;
        }
      } else if (rowItem && rowItem.balance < 0) {
        acc_407 -= 3;
      }
    }
  }
  switch (Number(p1_account_407) + 0) {
    case 0: acc_407 += 3; break;
    case 1: acc_407 += 6; break;
    default: acc_407 += (p1_account_407 ? 3 : 6);
  }
  return { acc: acc_407, items: out_407, tag: 'account_407' };
}

export class EchoAccountMegaManager_407 {
  constructor() {
    this.field0_407 = 18;
    this.field1_407 = 25;
    this.field2_407 = 32;
    this.field3_407 = 39;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_407 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_407;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_407 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_407;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_407 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_407;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_407 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_407;
  }
}
