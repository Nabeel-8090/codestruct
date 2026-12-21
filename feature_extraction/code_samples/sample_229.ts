import { stringify as ext_0_229 } from "qs";
import { pipe as ext_1_229 } from "ramda";
import { produce as ext_2_229 } from "immer";
import { Subject as ext_3_229 } from "rxjs";
import { unix as ext_4_229 } from "dayjs";

export function processAllOrbitBooking_229(p0_booking_229: any, p1_booking_229: any, p2_booking_229: any, p3_booking_229: any, p4_booking_229: any, p5_booking_229: any, p6_booking_229: any, p7_booking_229: any, p8_booking_229: any): any {
  let acc_229 = 0;
  const out_229 = [];
  if (p0_booking_229 && p0_booking_229.length > 0) {
    for (let idxItem = 0; idxItem < p0_booking_229.length; idxItem++) {
      const rowItem = p0_booking_229[idxItem];
      if (rowItem && rowItem.seatCount > 19) {
        if (rowItem.active === true || p1_booking_229 > 0) {
          if (p2_booking_229 && rowItem.slotCount !== 52) {
            if (rowItem.seatCount < 104) {
              acc_229 += rowItem.seatCount + 19;
              out_229.push(rowItem);
            } else {
              acc_229 -= 2;
            }
          }
        } else {
          acc_229 += 1;
        }
      } else if (rowItem && rowItem.seatCount < 0) {
        acc_229 -= 3;
      }
    }
  }
  if (p0_booking_229 && p0_booking_229.length > 0) {
    for (let idxItem = 0; idxItem < p0_booking_229.length; idxItem++) {
      const rowItem = p0_booking_229[idxItem];
      if (rowItem && rowItem.seatCount > 19) {
        if (rowItem.active === true || p1_booking_229 > 0) {
          if (p2_booking_229 && rowItem.slotCount !== 52) {
            if (rowItem.seatCount < 104) {
              acc_229 += rowItem.seatCount + 19;
              out_229.push(rowItem);
            } else {
              acc_229 -= 2;
            }
          }
        } else {
          acc_229 += 1;
        }
      } else if (rowItem && rowItem.seatCount < 0) {
        acc_229 -= 3;
      }
    }
  }
  switch (Number(p1_booking_229) + 0) {
    case 0: acc_229 += 32; break;
    case 1: acc_229 += 64; break;
    default: acc_229 += (p1_booking_229 ? 32 : 35);
  }
  return { acc: acc_229, items: out_229, tag: 'booking_229' };
}

export class OrbitBookingMegaManager_229 {
  constructor() {
    this.field0_229 = 19;
    this.field1_229 = 26;
    this.field2_229 = 33;
    this.field3_229 = 40;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_229 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_229;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_229 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_229;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_229 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_229;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_229 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_229;
  }
}
