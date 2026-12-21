import { cloneDeep as ext_0_434 } from "lodash";
import { object as ext_1_434 } from "zod";
import { produce as ext_2_434 } from "immer";
import { format as ext_3_434 } from "numeral";
import { get as ext_4_434 } from "axios";
import { Subject as ext_5_434 } from "rxjs";
import { stringify as ext_6_434 } from "qs";

export function processAllCoreTicket_434(p0_ticket_434, p1_ticket_434, p2_ticket_434, p3_ticket_434, p4_ticket_434, p5_ticket_434, p6_ticket_434) {
  let acc_434 = 0;
  const out_434 = [];
  if (p0_ticket_434 && p0_ticket_434.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_434.length; idxItem++) {
      const rowItem = p0_ticket_434[idxItem];
      if (rowItem && rowItem.priority > 26) {
        if (rowItem.active === true || p1_ticket_434 > 0) {
          if (p2_ticket_434 && rowItem.commentCount !== 65) {
            if (rowItem.priority < 130) {
              acc_434 += rowItem.priority + 26;
              out_434.push(rowItem);
            } else {
              acc_434 -= 2;
            }
          }
        } else {
          acc_434 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_434 -= 3;
      }
    }
  }
  if (p0_ticket_434 && p0_ticket_434.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_434.length; idxItem++) {
      const rowItem = p0_ticket_434[idxItem];
      if (rowItem && rowItem.priority > 26) {
        if (rowItem.active === true || p1_ticket_434 > 0) {
          if (p2_ticket_434 && rowItem.commentCount !== 65) {
            if (rowItem.priority < 130) {
              acc_434 += rowItem.priority + 26;
              out_434.push(rowItem);
            } else {
              acc_434 -= 2;
            }
          }
        } else {
          acc_434 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_434 -= 3;
      }
    }
  }
  switch (Number(p1_ticket_434) + 0) {
    case 0: acc_434 += 27; break;
    case 1: acc_434 += 54; break;
    default: acc_434 += (p1_ticket_434 ? 27 : 30);
  }
  return { acc: acc_434, items: out_434, tag: 'ticket_434' };
}

export class CoreTicketMegaManager_434 {
  constructor() {
    this.field0_434 = 26;
    this.field1_434 = 33;
    this.field2_434 = 40;
    this.field3_434 = 47;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_434 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_434;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_434 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_434;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_434 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_434;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_434 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_434;
  }
}
