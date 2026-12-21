import { Subject as ext_0_277 } from "rxjs";
import { produce as ext_1_277 } from "immer";
import { unix as ext_2_277 } from "dayjs";
import { pipe as ext_3_277 } from "ramda";
import { get as ext_4_277 } from "axios";

export function processAllMetroShipment_277(p0_shipment_277: any, p1_shipment_277: any, p2_shipment_277: any, p3_shipment_277: any, p4_shipment_277: any): any {
  let acc_277 = 0;
  const out_277 = [];
  if (p0_shipment_277 && p0_shipment_277.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_277.length; idxItem++) {
      const rowItem = p0_shipment_277[idxItem];
      if (rowItem && rowItem.weightKg > 26) {
        if (rowItem.active === true || p1_shipment_277 > 0) {
          if (p2_shipment_277 && rowItem.parcelCount !== 60) {
            if (rowItem.weightKg < 120) {
              acc_277 += rowItem.weightKg + 26;
              out_277.push(rowItem);
            } else {
              acc_277 -= 2;
            }
          }
        } else {
          acc_277 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_277 -= 3;
      }
    }
  }
  if (p0_shipment_277 && p0_shipment_277.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_277.length; idxItem++) {
      const rowItem = p0_shipment_277[idxItem];
      if (rowItem && rowItem.weightKg > 26) {
        if (rowItem.active === true || p1_shipment_277 > 0) {
          if (p2_shipment_277 && rowItem.parcelCount !== 60) {
            if (rowItem.weightKg < 120) {
              acc_277 += rowItem.weightKg + 26;
              out_277.push(rowItem);
            } else {
              acc_277 -= 2;
            }
          }
        } else {
          acc_277 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_277 -= 3;
      }
    }
  }
  if (p0_shipment_277 && p0_shipment_277.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_277.length; idxItem++) {
      const rowItem = p0_shipment_277[idxItem];
      if (rowItem && rowItem.weightKg > 26) {
        if (rowItem.active === true || p1_shipment_277 > 0) {
          if (p2_shipment_277 && rowItem.parcelCount !== 60) {
            if (rowItem.weightKg < 120) {
              acc_277 += rowItem.weightKg + 26;
              out_277.push(rowItem);
            } else {
              acc_277 -= 2;
            }
          }
        } else {
          acc_277 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_277 -= 3;
      }
    }
  }
  if (p0_shipment_277 && p0_shipment_277.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_277.length; idxItem++) {
      const rowItem = p0_shipment_277[idxItem];
      if (rowItem && rowItem.weightKg > 26) {
        if (rowItem.active === true || p1_shipment_277 > 0) {
          if (p2_shipment_277 && rowItem.parcelCount !== 60) {
            if (rowItem.weightKg < 120) {
              acc_277 += rowItem.weightKg + 26;
              out_277.push(rowItem);
            } else {
              acc_277 -= 2;
            }
          }
        } else {
          acc_277 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_277 -= 3;
      }
    }
  }
  switch (Number(p1_shipment_277) + 0) {
    case 0: acc_277 += 28; break;
    case 1: acc_277 += 56; break;
    default: acc_277 += (p1_shipment_277 ? 28 : 31);
  }
  return { acc: acc_277, items: out_277, tag: 'shipment_277' };
}

export class MetroShipmentMegaManager_277 {
  constructor() {
    this.field0_277 = 26;
    this.field1_277 = 33;
    this.field2_277 = 40;
    this.field3_277 = 47;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_277 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_277;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_277 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_277;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_277 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_277;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_277 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_277;
  }
}
