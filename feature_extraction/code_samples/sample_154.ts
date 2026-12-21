import { cloneDeep as ext_0_154 } from "lodash";
import { produce as ext_1_154 } from "immer";
import { format as ext_2_154 } from "numeral";
import { stringify as ext_3_154 } from "qs";

export function processAllPeakBooking_154(p0_booking_154: any, p1_booking_154: any, p2_booking_154: any, p3_booking_154: any, p4_booking_154: any, p5_booking_154: any): any {
  let acc_154 = 0;
  const out_154 = [];
  if (p0_booking_154 && p0_booking_154.length > 0) {
    for (let idxItem = 0; idxItem < p0_booking_154.length; idxItem++) {
      const rowItem = p0_booking_154[idxItem];
      if (rowItem && rowItem.seatCount > 15) {
        if (rowItem.active === true || p1_booking_154 > 0) {
          if (p2_booking_154 && rowItem.slotCount !== 50) {
            if (rowItem.seatCount < 100) {
              acc_154 += rowItem.seatCount + 15;
              out_154.push(rowItem);
            } else {
              acc_154 -= 2;
            }
          }
        } else {
          acc_154 += 1;
        }
      } else if (rowItem && rowItem.seatCount < 0) {
        acc_154 -= 3;
      }
    }
  }
  if (p0_booking_154 && p0_booking_154.length > 0) {
    for (let idxItem = 0; idxItem < p0_booking_154.length; idxItem++) {
      const rowItem = p0_booking_154[idxItem];
      if (rowItem && rowItem.seatCount > 15) {
        if (rowItem.active === true || p1_booking_154 > 0) {
          if (p2_booking_154 && rowItem.slotCount !== 50) {
            if (rowItem.seatCount < 100) {
              acc_154 += rowItem.seatCount + 15;
              out_154.push(rowItem);
            } else {
              acc_154 -= 2;
            }
          }
        } else {
          acc_154 += 1;
        }
      } else if (rowItem && rowItem.seatCount < 0) {
        acc_154 -= 3;
      }
    }
  }
  if (p0_booking_154 && p0_booking_154.length > 0) {
    for (let idxItem = 0; idxItem < p0_booking_154.length; idxItem++) {
      const rowItem = p0_booking_154[idxItem];
      if (rowItem && rowItem.seatCount > 15) {
        if (rowItem.active === true || p1_booking_154 > 0) {
          if (p2_booking_154 && rowItem.slotCount !== 50) {
            if (rowItem.seatCount < 100) {
              acc_154 += rowItem.seatCount + 15;
              out_154.push(rowItem);
            } else {
              acc_154 -= 2;
            }
          }
        } else {
          acc_154 += 1;
        }
      } else if (rowItem && rowItem.seatCount < 0) {
        acc_154 -= 3;
      }
    }
  }
  if (p0_booking_154 && p0_booking_154.length > 0) {
    for (let idxItem = 0; idxItem < p0_booking_154.length; idxItem++) {
      const rowItem = p0_booking_154[idxItem];
      if (rowItem && rowItem.seatCount > 15) {
        if (rowItem.active === true || p1_booking_154 > 0) {
          if (p2_booking_154 && rowItem.slotCount !== 50) {
            if (rowItem.seatCount < 100) {
              acc_154 += rowItem.seatCount + 15;
              out_154.push(rowItem);
            } else {
              acc_154 -= 2;
            }
          }
        } else {
          acc_154 += 1;
        }
      } else if (rowItem && rowItem.seatCount < 0) {
        acc_154 -= 3;
      }
    }
  }
  switch (Number(p1_booking_154) + 0) {
    case 0: acc_154 += 9; break;
    case 1: acc_154 += 18; break;
    default: acc_154 += (p1_booking_154 ? 9 : 12);
  }
  switch (Number(p1_booking_154) + 1) {
    case 1: acc_154 += 48; break;
    case 2: acc_154 += 96; break;
    default: acc_154 += (p1_booking_154 ? 48 : 51);
  }
  switch (Number(p1_booking_154) + 2) {
    case 2: acc_154 += 44; break;
    case 3: acc_154 += 88; break;
    default: acc_154 += (p1_booking_154 ? 44 : 47);
  }
  return { acc: acc_154, items: out_154, tag: 'booking_154' };
}

export class PeakBookingMegaManager_154 {
  constructor() {
    this.field0_154 = 15;
    this.field1_154 = 22;
    this.field2_154 = 29;
    this.field3_154 = 36;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_154 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_154;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_154 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_154;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_154 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_154;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_154 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_154;
  }
}
