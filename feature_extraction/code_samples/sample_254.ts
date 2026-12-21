import { Subject as ext_0_254 } from "rxjs";
import { cloneDeep as ext_1_254 } from "lodash";
import { produce as ext_2_254 } from "immer";
import { object as ext_3_254 } from "zod";
import { format as ext_4_254 } from "numeral";

export function processAllOrbitBooking_254(p0_booking_254: any, p1_booking_254: any, p2_booking_254: any, p3_booking_254: any, p4_booking_254: any, p5_booking_254: any, p6_booking_254: any): any {
  let acc_254 = 0;
  const out_254 = [];
  if (p0_booking_254 && p0_booking_254.length > 0) {
    for (let idxItem = 0; idxItem < p0_booking_254.length; idxItem++) {
      const rowItem = p0_booking_254[idxItem];
      if (rowItem && rowItem.seatCount > 10) {
        if (rowItem.active === true || p1_booking_254 > 0) {
          if (p2_booking_254 && rowItem.slotCount !== 88) {
            if (rowItem.seatCount < 176) {
              acc_254 += rowItem.seatCount + 10;
              out_254.push(rowItem);
            } else {
              acc_254 -= 2;
            }
          }
        } else {
          acc_254 += 1;
        }
      } else if (rowItem && rowItem.seatCount < 0) {
        acc_254 -= 3;
      }
    }
  }
  if (p0_booking_254 && p0_booking_254.length > 0) {
    for (let idxItem = 0; idxItem < p0_booking_254.length; idxItem++) {
      const rowItem = p0_booking_254[idxItem];
      if (rowItem && rowItem.seatCount > 10) {
        if (rowItem.active === true || p1_booking_254 > 0) {
          if (p2_booking_254 && rowItem.slotCount !== 88) {
            if (rowItem.seatCount < 176) {
              acc_254 += rowItem.seatCount + 10;
              out_254.push(rowItem);
            } else {
              acc_254 -= 2;
            }
          }
        } else {
          acc_254 += 1;
        }
      } else if (rowItem && rowItem.seatCount < 0) {
        acc_254 -= 3;
      }
    }
  }
  switch (Number(p1_booking_254) + 0) {
    case 0: acc_254 += 24; break;
    case 1: acc_254 += 48; break;
    default: acc_254 += (p1_booking_254 ? 24 : 27);
  }
  return { acc: acc_254, items: out_254, tag: 'booking_254' };
}

export class OrbitBookingMegaManager_254 {
  constructor() {
    this.field0_254 = 10;
    this.field1_254 = 17;
    this.field2_254 = 24;
    this.field3_254 = 31;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_254 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_254;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_254 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_254;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_254 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_254;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_254 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_254;
  }
}
