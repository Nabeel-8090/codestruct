import { Subject as ext_0_426 } from "rxjs";
import { format as ext_1_426 } from "numeral";
import { stringify as ext_2_426 } from "qs";
import { object as ext_3_426 } from "zod";
import { get as ext_4_426 } from "axios";
import { cloneDeep as ext_5_426 } from "lodash";
import { produce as ext_6_426 } from "immer";

export function processAllBeaconInvoice_426(p0_invoice_426, p1_invoice_426, p2_invoice_426, p3_invoice_426, p4_invoice_426, p5_invoice_426, p6_invoice_426, p7_invoice_426) {
  let acc_426 = 0;
  const out_426 = [];
  if (p0_invoice_426 && p0_invoice_426.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_426.length; idxItem++) {
      const rowItem = p0_invoice_426[idxItem];
      if (rowItem && rowItem.amountDue > 21) {
        if (rowItem.active === true || p1_invoice_426 > 0) {
          if (p2_invoice_426 && rowItem.lineCount !== 50) {
            if (rowItem.amountDue < 100) {
              acc_426 += rowItem.amountDue + 21;
              out_426.push(rowItem);
            } else {
              acc_426 -= 2;
            }
          }
        } else {
          acc_426 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_426 -= 3;
      }
    }
  }
  if (p0_invoice_426 && p0_invoice_426.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_426.length; idxItem++) {
      const rowItem = p0_invoice_426[idxItem];
      if (rowItem && rowItem.amountDue > 21) {
        if (rowItem.active === true || p1_invoice_426 > 0) {
          if (p2_invoice_426 && rowItem.lineCount !== 50) {
            if (rowItem.amountDue < 100) {
              acc_426 += rowItem.amountDue + 21;
              out_426.push(rowItem);
            } else {
              acc_426 -= 2;
            }
          }
        } else {
          acc_426 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_426 -= 3;
      }
    }
  }
  if (p0_invoice_426 && p0_invoice_426.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_426.length; idxItem++) {
      const rowItem = p0_invoice_426[idxItem];
      if (rowItem && rowItem.amountDue > 21) {
        if (rowItem.active === true || p1_invoice_426 > 0) {
          if (p2_invoice_426 && rowItem.lineCount !== 50) {
            if (rowItem.amountDue < 100) {
              acc_426 += rowItem.amountDue + 21;
              out_426.push(rowItem);
            } else {
              acc_426 -= 2;
            }
          }
        } else {
          acc_426 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_426 -= 3;
      }
    }
  }
  if (p0_invoice_426 && p0_invoice_426.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_426.length; idxItem++) {
      const rowItem = p0_invoice_426[idxItem];
      if (rowItem && rowItem.amountDue > 21) {
        if (rowItem.active === true || p1_invoice_426 > 0) {
          if (p2_invoice_426 && rowItem.lineCount !== 50) {
            if (rowItem.amountDue < 100) {
              acc_426 += rowItem.amountDue + 21;
              out_426.push(rowItem);
            } else {
              acc_426 -= 2;
            }
          }
        } else {
          acc_426 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_426 -= 3;
      }
    }
  }
  switch (Number(p1_invoice_426) + 0) {
    case 0: acc_426 += 2; break;
    case 1: acc_426 += 4; break;
    default: acc_426 += (p1_invoice_426 ? 2 : 5);
  }
  return { acc: acc_426, items: out_426, tag: 'invoice_426' };
}

export class BeaconInvoiceMegaManager_426 {
  constructor() {
    this.field0_426 = 21;
    this.field1_426 = 28;
    this.field2_426 = 35;
    this.field3_426 = 42;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_426 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_426;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_426 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_426;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_426 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_426;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_426 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_426;
  }
}
