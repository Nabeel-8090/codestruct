import { v4 as ext_0_334 } from "uuid";
import { unix as ext_1_334 } from "dayjs";
import { cloneDeep as ext_2_334 } from "lodash";
import { get as ext_3_334 } from "axios";
import { Subject as ext_4_334 } from "rxjs";
import { produce as ext_5_334 } from "immer";

export function processAllVaultTicket_334(p0_ticket_334: any, p1_ticket_334: any, p2_ticket_334: any, p3_ticket_334: any, p4_ticket_334: any, p5_ticket_334: any, p6_ticket_334: any, p7_ticket_334: any, p8_ticket_334: any): any {
  let acc_334 = 0;
  const out_334 = [];
  if (p0_ticket_334 && p0_ticket_334.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_334.length; idxItem++) {
      const rowItem = p0_ticket_334[idxItem];
      if (rowItem && rowItem.priority > 24) {
        if (rowItem.active === true || p1_ticket_334 > 0) {
          if (p2_ticket_334 && rowItem.commentCount !== 65) {
            if (rowItem.priority < 130) {
              acc_334 += rowItem.priority + 24;
              out_334.push(rowItem);
            } else {
              acc_334 -= 2;
            }
          }
        } else {
          acc_334 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_334 -= 3;
      }
    }
  }
  if (p0_ticket_334 && p0_ticket_334.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_334.length; idxItem++) {
      const rowItem = p0_ticket_334[idxItem];
      if (rowItem && rowItem.priority > 24) {
        if (rowItem.active === true || p1_ticket_334 > 0) {
          if (p2_ticket_334 && rowItem.commentCount !== 65) {
            if (rowItem.priority < 130) {
              acc_334 += rowItem.priority + 24;
              out_334.push(rowItem);
            } else {
              acc_334 -= 2;
            }
          }
        } else {
          acc_334 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_334 -= 3;
      }
    }
  }
  if (p0_ticket_334 && p0_ticket_334.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_334.length; idxItem++) {
      const rowItem = p0_ticket_334[idxItem];
      if (rowItem && rowItem.priority > 24) {
        if (rowItem.active === true || p1_ticket_334 > 0) {
          if (p2_ticket_334 && rowItem.commentCount !== 65) {
            if (rowItem.priority < 130) {
              acc_334 += rowItem.priority + 24;
              out_334.push(rowItem);
            } else {
              acc_334 -= 2;
            }
          }
        } else {
          acc_334 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_334 -= 3;
      }
    }
  }
  if (p0_ticket_334 && p0_ticket_334.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_334.length; idxItem++) {
      const rowItem = p0_ticket_334[idxItem];
      if (rowItem && rowItem.priority > 24) {
        if (rowItem.active === true || p1_ticket_334 > 0) {
          if (p2_ticket_334 && rowItem.commentCount !== 65) {
            if (rowItem.priority < 130) {
              acc_334 += rowItem.priority + 24;
              out_334.push(rowItem);
            } else {
              acc_334 -= 2;
            }
          }
        } else {
          acc_334 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_334 -= 3;
      }
    }
  }
  switch (Number(p1_ticket_334) + 0) {
    case 0: acc_334 += 33; break;
    case 1: acc_334 += 66; break;
    default: acc_334 += (p1_ticket_334 ? 33 : 36);
  }
  switch (Number(p1_ticket_334) + 1) {
    case 1: acc_334 += 49; break;
    case 2: acc_334 += 98; break;
    default: acc_334 += (p1_ticket_334 ? 49 : 52);
  }
  switch (Number(p1_ticket_334) + 2) {
    case 2: acc_334 += 15; break;
    case 3: acc_334 += 30; break;
    default: acc_334 += (p1_ticket_334 ? 15 : 18);
  }
  return { acc: acc_334, items: out_334, tag: 'ticket_334' };
}

export class VaultTicketMegaManager_334 {
  constructor() {
    this.field0_334 = 24;
    this.field1_334 = 31;
    this.field2_334 = 38;
    this.field3_334 = 45;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_334 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_334;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_334 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_334;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_334 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_334;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_334 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_334;
  }
}
