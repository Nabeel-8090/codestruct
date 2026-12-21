import { produce as ext_0_430 } from "immer";
import { cloneDeep as ext_1_430 } from "lodash";
import { format as ext_2_430 } from "numeral";
import { unix as ext_3_430 } from "dayjs";
import { Subject as ext_4_430 } from "rxjs";
import { stringify as ext_5_430 } from "qs";
import { get as ext_6_430 } from "axios";

export function processAllCoreTelemetry_430(p0_telemetry_430: any, p1_telemetry_430: any, p2_telemetry_430: any, p3_telemetry_430: any, p4_telemetry_430: any): any {
  let acc_430 = 0;
  const out_430 = [];
  if (p0_telemetry_430 && p0_telemetry_430.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_430.length; idxItem++) {
      const rowItem = p0_telemetry_430[idxItem];
      if (rowItem && rowItem.latencyMs > 29) {
        if (rowItem.active === true || p1_telemetry_430 > 0) {
          if (p2_telemetry_430 && rowItem.signalCount !== 73) {
            if (rowItem.latencyMs < 146) {
              acc_430 += rowItem.latencyMs + 29;
              out_430.push(rowItem);
            } else {
              acc_430 -= 2;
            }
          }
        } else {
          acc_430 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_430 -= 3;
      }
    }
  }
  if (p0_telemetry_430 && p0_telemetry_430.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_430.length; idxItem++) {
      const rowItem = p0_telemetry_430[idxItem];
      if (rowItem && rowItem.latencyMs > 29) {
        if (rowItem.active === true || p1_telemetry_430 > 0) {
          if (p2_telemetry_430 && rowItem.signalCount !== 73) {
            if (rowItem.latencyMs < 146) {
              acc_430 += rowItem.latencyMs + 29;
              out_430.push(rowItem);
            } else {
              acc_430 -= 2;
            }
          }
        } else {
          acc_430 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_430 -= 3;
      }
    }
  }
  switch (Number(p1_telemetry_430) + 0) {
    case 0: acc_430 += 43; break;
    case 1: acc_430 += 86; break;
    default: acc_430 += (p1_telemetry_430 ? 43 : 46);
  }
  switch (Number(p1_telemetry_430) + 1) {
    case 1: acc_430 += 40; break;
    case 2: acc_430 += 80; break;
    default: acc_430 += (p1_telemetry_430 ? 40 : 43);
  }
  switch (Number(p1_telemetry_430) + 2) {
    case 2: acc_430 += 32; break;
    case 3: acc_430 += 64; break;
    default: acc_430 += (p1_telemetry_430 ? 32 : 35);
  }
  return { acc: acc_430, items: out_430, tag: 'telemetry_430' };
}

export class CoreTelemetryMegaManager_430 {
  constructor() {
    this.field0_430 = 29;
    this.field1_430 = 36;
    this.field2_430 = 43;
    this.field3_430 = 50;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_430 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_430;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_430 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_430;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_430 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_430;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_430 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_430;
  }
}
