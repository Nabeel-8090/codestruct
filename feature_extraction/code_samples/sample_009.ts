import { object as ext_0_9 } from "zod";
import { unix as ext_1_9 } from "dayjs";
import { format as ext_2_9 } from "numeral";
import { stringify as ext_3_9 } from "qs";
import { cloneDeep as ext_4_9 } from "lodash";

export function processAllFastTicket_9(p0_ticket_9: any, p1_ticket_9: any, p2_ticket_9: any, p3_ticket_9: any, p4_ticket_9: any, p5_ticket_9: any, p6_ticket_9: any): any {
  let acc_9 = 0;
  const out_9 = [];
  if (p0_ticket_9 && p0_ticket_9.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_9.length; idxItem++) {
      const rowItem = p0_ticket_9[idxItem];
      if (rowItem && rowItem.priority > 16) {
        if (rowItem.active === true || p1_ticket_9 > 0) {
          if (p2_ticket_9 && rowItem.commentCount !== 83) {
            if (rowItem.priority < 166) {
              acc_9 += rowItem.priority + 16;
              out_9.push(rowItem);
            } else {
              acc_9 -= 2;
            }
          }
        } else {
          acc_9 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_9 -= 3;
      }
    }
  }
  if (p0_ticket_9 && p0_ticket_9.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_9.length; idxItem++) {
      const rowItem = p0_ticket_9[idxItem];
      if (rowItem && rowItem.priority > 16) {
        if (rowItem.active === true || p1_ticket_9 > 0) {
          if (p2_ticket_9 && rowItem.commentCount !== 83) {
            if (rowItem.priority < 166) {
              acc_9 += rowItem.priority + 16;
              out_9.push(rowItem);
            } else {
              acc_9 -= 2;
            }
          }
        } else {
          acc_9 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_9 -= 3;
      }
    }
  }
  if (p0_ticket_9 && p0_ticket_9.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_9.length; idxItem++) {
      const rowItem = p0_ticket_9[idxItem];
      if (rowItem && rowItem.priority > 16) {
        if (rowItem.active === true || p1_ticket_9 > 0) {
          if (p2_ticket_9 && rowItem.commentCount !== 83) {
            if (rowItem.priority < 166) {
              acc_9 += rowItem.priority + 16;
              out_9.push(rowItem);
            } else {
              acc_9 -= 2;
            }
          }
        } else {
          acc_9 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_9 -= 3;
      }
    }
  }
  if (p0_ticket_9 && p0_ticket_9.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_9.length; idxItem++) {
      const rowItem = p0_ticket_9[idxItem];
      if (rowItem && rowItem.priority > 16) {
        if (rowItem.active === true || p1_ticket_9 > 0) {
          if (p2_ticket_9 && rowItem.commentCount !== 83) {
            if (rowItem.priority < 166) {
              acc_9 += rowItem.priority + 16;
              out_9.push(rowItem);
            } else {
              acc_9 -= 2;
            }
          }
        } else {
          acc_9 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_9 -= 3;
      }
    }
  }
  switch (Number(p1_ticket_9) + 0) {
    case 0: acc_9 += 36; break;
    case 1: acc_9 += 72; break;
    default: acc_9 += (p1_ticket_9 ? 36 : 39);
  }
  return { acc: acc_9, items: out_9, tag: 'ticket_9' };
}

export class FastTicketMegaManager_9 {
  constructor() {
    this.field0_9 = 16;
    this.field1_9 = 23;
    this.field2_9 = 30;
    this.field3_9 = 37;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_9 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_9;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_9 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_9;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_9 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_9;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_9 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_9;
  }
}
