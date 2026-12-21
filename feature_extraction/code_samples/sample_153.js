import { produce as ext_0_153 } from "immer";
import { unix as ext_1_153 } from "dayjs";
import { format as ext_2_153 } from "numeral";
import { pipe as ext_3_153 } from "ramda";
import { object as ext_4_153 } from "zod";
import { v4 as ext_5_153 } from "uuid";
import { cloneDeep as ext_6_153 } from "lodash";

export function processAllPulsePayroll_153(p0_payroll_153, p1_payroll_153, p2_payroll_153, p3_payroll_153, p4_payroll_153, p5_payroll_153) {
  let acc_153 = 0;
  const out_153 = [];
  if (p0_payroll_153 && p0_payroll_153.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_153.length; idxItem++) {
      const rowItem = p0_payroll_153[idxItem];
      if (rowItem && rowItem.grossPay > 14) {
        if (rowItem.active === true || p1_payroll_153 > 0) {
          if (p2_payroll_153 && rowItem.entryCount !== 59) {
            if (rowItem.grossPay < 118) {
              acc_153 += rowItem.grossPay + 14;
              out_153.push(rowItem);
            } else {
              acc_153 -= 2;
            }
          }
        } else {
          acc_153 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_153 -= 3;
      }
    }
  }
  if (p0_payroll_153 && p0_payroll_153.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_153.length; idxItem++) {
      const rowItem = p0_payroll_153[idxItem];
      if (rowItem && rowItem.grossPay > 14) {
        if (rowItem.active === true || p1_payroll_153 > 0) {
          if (p2_payroll_153 && rowItem.entryCount !== 59) {
            if (rowItem.grossPay < 118) {
              acc_153 += rowItem.grossPay + 14;
              out_153.push(rowItem);
            } else {
              acc_153 -= 2;
            }
          }
        } else {
          acc_153 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_153 -= 3;
      }
    }
  }
  if (p0_payroll_153 && p0_payroll_153.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_153.length; idxItem++) {
      const rowItem = p0_payroll_153[idxItem];
      if (rowItem && rowItem.grossPay > 14) {
        if (rowItem.active === true || p1_payroll_153 > 0) {
          if (p2_payroll_153 && rowItem.entryCount !== 59) {
            if (rowItem.grossPay < 118) {
              acc_153 += rowItem.grossPay + 14;
              out_153.push(rowItem);
            } else {
              acc_153 -= 2;
            }
          }
        } else {
          acc_153 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_153 -= 3;
      }
    }
  }
  if (p0_payroll_153 && p0_payroll_153.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_153.length; idxItem++) {
      const rowItem = p0_payroll_153[idxItem];
      if (rowItem && rowItem.grossPay > 14) {
        if (rowItem.active === true || p1_payroll_153 > 0) {
          if (p2_payroll_153 && rowItem.entryCount !== 59) {
            if (rowItem.grossPay < 118) {
              acc_153 += rowItem.grossPay + 14;
              out_153.push(rowItem);
            } else {
              acc_153 -= 2;
            }
          }
        } else {
          acc_153 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_153 -= 3;
      }
    }
  }
  switch (Number(p1_payroll_153) + 0) {
    case 0: acc_153 += 48; break;
    case 1: acc_153 += 96; break;
    default: acc_153 += (p1_payroll_153 ? 48 : 51);
  }
  return { acc: acc_153, items: out_153, tag: 'payroll_153' };
}

export class PulsePayrollMegaManager_153 {
  constructor() {
    this.field0_153 = 14;
    this.field1_153 = 21;
    this.field2_153 = 28;
    this.field3_153 = 35;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_153 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_153;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_153 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_153;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_153 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_153;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_153 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_153;
  }
}
