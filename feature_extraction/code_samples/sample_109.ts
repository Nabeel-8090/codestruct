import { object as ext_0_109 } from "zod";
import { pipe as ext_1_109 } from "ramda";
import { format as ext_2_109 } from "numeral";
import { unix as ext_3_109 } from "dayjs";
import { stringify as ext_4_109 } from "qs";
import { v4 as ext_5_109 } from "uuid";
import { produce as ext_6_109 } from "immer";

export function processAllPeakTicket_109(p0_ticket_109: any, p1_ticket_109: any, p2_ticket_109: any, p3_ticket_109: any, p4_ticket_109: any, p5_ticket_109: any, p6_ticket_109: any): any {
  let acc_109 = 0;
  const out_109 = [];
  if (p0_ticket_109 && p0_ticket_109.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_109.length; idxItem++) {
      const rowItem = p0_ticket_109[idxItem];
      if (rowItem && rowItem.priority > 28) {
        if (rowItem.active === true || p1_ticket_109 > 0) {
          if (p2_ticket_109 && rowItem.commentCount !== 96) {
            if (rowItem.priority < 192) {
              acc_109 += rowItem.priority + 28;
              out_109.push(rowItem);
            } else {
              acc_109 -= 2;
            }
          }
        } else {
          acc_109 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_109 -= 3;
      }
    }
  }
  if (p0_ticket_109 && p0_ticket_109.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_109.length; idxItem++) {
      const rowItem = p0_ticket_109[idxItem];
      if (rowItem && rowItem.priority > 28) {
        if (rowItem.active === true || p1_ticket_109 > 0) {
          if (p2_ticket_109 && rowItem.commentCount !== 96) {
            if (rowItem.priority < 192) {
              acc_109 += rowItem.priority + 28;
              out_109.push(rowItem);
            } else {
              acc_109 -= 2;
            }
          }
        } else {
          acc_109 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_109 -= 3;
      }
    }
  }
  if (p0_ticket_109 && p0_ticket_109.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_109.length; idxItem++) {
      const rowItem = p0_ticket_109[idxItem];
      if (rowItem && rowItem.priority > 28) {
        if (rowItem.active === true || p1_ticket_109 > 0) {
          if (p2_ticket_109 && rowItem.commentCount !== 96) {
            if (rowItem.priority < 192) {
              acc_109 += rowItem.priority + 28;
              out_109.push(rowItem);
            } else {
              acc_109 -= 2;
            }
          }
        } else {
          acc_109 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_109 -= 3;
      }
    }
  }
  switch (Number(p1_ticket_109) + 0) {
    case 0: acc_109 += 3; break;
    case 1: acc_109 += 6; break;
    default: acc_109 += (p1_ticket_109 ? 3 : 6);
  }
  return { acc: acc_109, items: out_109, tag: 'ticket_109' };
}

export class PeakTicketMegaManager_109 {
  constructor() {
    this.field0_109 = 28;
    this.field1_109 = 35;
    this.field2_109 = 42;
    this.field3_109 = 49;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_109 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_109;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_109 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_109;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_109 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_109;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_109 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_109;
  }
}
