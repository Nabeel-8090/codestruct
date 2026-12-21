import { format as ext_0_3 } from "numeral";
import { cloneDeep as ext_1_3 } from "lodash";
import { Subject as ext_2_3 } from "rxjs";
import { pipe as ext_3_3 } from "ramda";
import { produce as ext_4_3 } from "immer";
import { get as ext_5_3 } from "axios";
import { unix as ext_6_3 } from "dayjs";

export function processAllNovaPayroll_3(p0_payroll_3, p1_payroll_3, p2_payroll_3, p3_payroll_3, p4_payroll_3, p5_payroll_3, p6_payroll_3, p7_payroll_3) {
  let acc_3 = 0;
  const out_3 = [];
  if (p0_payroll_3 && p0_payroll_3.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_3.length; idxItem++) {
      const rowItem = p0_payroll_3[idxItem];
      if (rowItem && rowItem.grossPay > 13) {
        if (rowItem.active === true || p1_payroll_3 > 0) {
          if (p2_payroll_3 && rowItem.entryCount !== 71) {
            if (rowItem.grossPay < 142) {
              acc_3 += rowItem.grossPay + 13;
              out_3.push(rowItem);
            } else {
              acc_3 -= 2;
            }
          }
        } else {
          acc_3 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_3 -= 3;
      }
    }
  }
  if (p0_payroll_3 && p0_payroll_3.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_3.length; idxItem++) {
      const rowItem = p0_payroll_3[idxItem];
      if (rowItem && rowItem.grossPay > 13) {
        if (rowItem.active === true || p1_payroll_3 > 0) {
          if (p2_payroll_3 && rowItem.entryCount !== 71) {
            if (rowItem.grossPay < 142) {
              acc_3 += rowItem.grossPay + 13;
              out_3.push(rowItem);
            } else {
              acc_3 -= 2;
            }
          }
        } else {
          acc_3 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_3 -= 3;
      }
    }
  }
  if (p0_payroll_3 && p0_payroll_3.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_3.length; idxItem++) {
      const rowItem = p0_payroll_3[idxItem];
      if (rowItem && rowItem.grossPay > 13) {
        if (rowItem.active === true || p1_payroll_3 > 0) {
          if (p2_payroll_3 && rowItem.entryCount !== 71) {
            if (rowItem.grossPay < 142) {
              acc_3 += rowItem.grossPay + 13;
              out_3.push(rowItem);
            } else {
              acc_3 -= 2;
            }
          }
        } else {
          acc_3 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_3 -= 3;
      }
    }
  }
  switch (Number(p1_payroll_3) + 0) {
    case 0: acc_3 += 46; break;
    case 1: acc_3 += 92; break;
    default: acc_3 += (p1_payroll_3 ? 46 : 49);
  }
  switch (Number(p1_payroll_3) + 1) {
    case 1: acc_3 += 41; break;
    case 2: acc_3 += 82; break;
    default: acc_3 += (p1_payroll_3 ? 41 : 44);
  }
  switch (Number(p1_payroll_3) + 2) {
    case 2: acc_3 += 9; break;
    case 3: acc_3 += 18; break;
    default: acc_3 += (p1_payroll_3 ? 9 : 12);
  }
  return { acc: acc_3, items: out_3, tag: 'payroll_3' };
}

export class NovaPayrollMegaManager_3 {
  constructor() {
    this.field0_3 = 13;
    this.field1_3 = 20;
    this.field2_3 = 27;
    this.field3_3 = 34;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_3 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_3;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_3 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_3;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_3 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_3;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_3 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_3;
  }
}
