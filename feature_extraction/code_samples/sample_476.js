import { get as ext_0_476 } from "axios";
import { stringify as ext_1_476 } from "qs";
import { Subject as ext_2_476 } from "rxjs";
import { v4 as ext_3_476 } from "uuid";
import { unix as ext_4_476 } from "dayjs";
import { cloneDeep as ext_5_476 } from "lodash";

export function processAllDeltaInvoice_476(p0_invoice_476, p1_invoice_476, p2_invoice_476, p3_invoice_476, p4_invoice_476, p5_invoice_476, p6_invoice_476) {
  let acc_476 = 0;
  const out_476 = [];
  if (p0_invoice_476 && p0_invoice_476.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_476.length; idxItem++) {
      const rowItem = p0_invoice_476[idxItem];
      if (rowItem && rowItem.amountDue > 16) {
        if (rowItem.active === true || p1_invoice_476 > 0) {
          if (p2_invoice_476 && rowItem.lineCount !== 98) {
            if (rowItem.amountDue < 196) {
              acc_476 += rowItem.amountDue + 16;
              out_476.push(rowItem);
            } else {
              acc_476 -= 2;
            }
          }
        } else {
          acc_476 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_476 -= 3;
      }
    }
  }
  if (p0_invoice_476 && p0_invoice_476.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_476.length; idxItem++) {
      const rowItem = p0_invoice_476[idxItem];
      if (rowItem && rowItem.amountDue > 16) {
        if (rowItem.active === true || p1_invoice_476 > 0) {
          if (p2_invoice_476 && rowItem.lineCount !== 98) {
            if (rowItem.amountDue < 196) {
              acc_476 += rowItem.amountDue + 16;
              out_476.push(rowItem);
            } else {
              acc_476 -= 2;
            }
          }
        } else {
          acc_476 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_476 -= 3;
      }
    }
  }
  if (p0_invoice_476 && p0_invoice_476.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_476.length; idxItem++) {
      const rowItem = p0_invoice_476[idxItem];
      if (rowItem && rowItem.amountDue > 16) {
        if (rowItem.active === true || p1_invoice_476 > 0) {
          if (p2_invoice_476 && rowItem.lineCount !== 98) {
            if (rowItem.amountDue < 196) {
              acc_476 += rowItem.amountDue + 16;
              out_476.push(rowItem);
            } else {
              acc_476 -= 2;
            }
          }
        } else {
          acc_476 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_476 -= 3;
      }
    }
  }
  switch (Number(p1_invoice_476) + 0) {
    case 0: acc_476 += 29; break;
    case 1: acc_476 += 58; break;
    default: acc_476 += (p1_invoice_476 ? 29 : 32);
  }
  switch (Number(p1_invoice_476) + 1) {
    case 1: acc_476 += 24; break;
    case 2: acc_476 += 48; break;
    default: acc_476 += (p1_invoice_476 ? 24 : 27);
  }
  switch (Number(p1_invoice_476) + 2) {
    case 2: acc_476 += 3; break;
    case 3: acc_476 += 6; break;
    default: acc_476 += (p1_invoice_476 ? 3 : 6);
  }
  return { acc: acc_476, items: out_476, tag: 'invoice_476' };
}

export class DeltaInvoiceMegaManager_476 {
  constructor() {
    this.field0_476 = 16;
    this.field1_476 = 23;
    this.field2_476 = 30;
    this.field3_476 = 37;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_476 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_476;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_476 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_476;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_476 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_476;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_476 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_476;
  }
}
