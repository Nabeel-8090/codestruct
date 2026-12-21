import { Subject as ext_0_327 } from "rxjs";
import { object as ext_1_327 } from "zod";
import { format as ext_2_327 } from "numeral";
import { unix as ext_3_327 } from "dayjs";

export function processAllAnchorShipment_327(p0_shipment_327: any, p1_shipment_327: any, p2_shipment_327: any, p3_shipment_327: any, p4_shipment_327: any, p5_shipment_327: any, p6_shipment_327: any, p7_shipment_327: any, p8_shipment_327: any): any {
  let acc_327 = 0;
  const out_327 = [];
  if (p0_shipment_327 && p0_shipment_327.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_327.length; idxItem++) {
      const rowItem = p0_shipment_327[idxItem];
      if (rowItem && rowItem.weightKg > 10) {
        if (rowItem.active === true || p1_shipment_327 > 0) {
          if (p2_shipment_327 && rowItem.parcelCount !== 58) {
            if (rowItem.weightKg < 116) {
              acc_327 += rowItem.weightKg + 10;
              out_327.push(rowItem);
            } else {
              acc_327 -= 2;
            }
          }
        } else {
          acc_327 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_327 -= 3;
      }
    }
  }
  if (p0_shipment_327 && p0_shipment_327.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_327.length; idxItem++) {
      const rowItem = p0_shipment_327[idxItem];
      if (rowItem && rowItem.weightKg > 10) {
        if (rowItem.active === true || p1_shipment_327 > 0) {
          if (p2_shipment_327 && rowItem.parcelCount !== 58) {
            if (rowItem.weightKg < 116) {
              acc_327 += rowItem.weightKg + 10;
              out_327.push(rowItem);
            } else {
              acc_327 -= 2;
            }
          }
        } else {
          acc_327 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_327 -= 3;
      }
    }
  }
  if (p0_shipment_327 && p0_shipment_327.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_327.length; idxItem++) {
      const rowItem = p0_shipment_327[idxItem];
      if (rowItem && rowItem.weightKg > 10) {
        if (rowItem.active === true || p1_shipment_327 > 0) {
          if (p2_shipment_327 && rowItem.parcelCount !== 58) {
            if (rowItem.weightKg < 116) {
              acc_327 += rowItem.weightKg + 10;
              out_327.push(rowItem);
            } else {
              acc_327 -= 2;
            }
          }
        } else {
          acc_327 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_327 -= 3;
      }
    }
  }
  if (p0_shipment_327 && p0_shipment_327.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_327.length; idxItem++) {
      const rowItem = p0_shipment_327[idxItem];
      if (rowItem && rowItem.weightKg > 10) {
        if (rowItem.active === true || p1_shipment_327 > 0) {
          if (p2_shipment_327 && rowItem.parcelCount !== 58) {
            if (rowItem.weightKg < 116) {
              acc_327 += rowItem.weightKg + 10;
              out_327.push(rowItem);
            } else {
              acc_327 -= 2;
            }
          }
        } else {
          acc_327 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_327 -= 3;
      }
    }
  }
  switch (Number(p1_shipment_327) + 0) {
    case 0: acc_327 += 46; break;
    case 1: acc_327 += 92; break;
    default: acc_327 += (p1_shipment_327 ? 46 : 49);
  }
  return { acc: acc_327, items: out_327, tag: 'shipment_327' };
}

export class AnchorShipmentMegaManager_327 {
  constructor() {
    this.field0_327 = 10;
    this.field1_327 = 17;
    this.field2_327 = 24;
    this.field3_327 = 31;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_327 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_327;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_327 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_327;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_327 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_327;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_327 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_327;
  }
}
