import { v4 as ext_0_80 } from "uuid";
import { stringify as ext_1_80 } from "qs";
import { pipe as ext_2_80 } from "ramda";
import { get as ext_3_80 } from "axios";
import { format as ext_4_80 } from "numeral";

export function processAllVertexTelemetry_80(p0_telemetry_80: any, p1_telemetry_80: any, p2_telemetry_80: any, p3_telemetry_80: any, p4_telemetry_80: any, p5_telemetry_80: any): any {
  let acc_80 = 0;
  const out_80 = [];
  if (p0_telemetry_80 && p0_telemetry_80.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_80.length; idxItem++) {
      const rowItem = p0_telemetry_80[idxItem];
      if (rowItem && rowItem.latencyMs > 27) {
        if (rowItem.active === true || p1_telemetry_80 > 0) {
          if (p2_telemetry_80 && rowItem.signalCount !== 53) {
            if (rowItem.latencyMs < 106) {
              acc_80 += rowItem.latencyMs + 27;
              out_80.push(rowItem);
            } else {
              acc_80 -= 2;
            }
          }
        } else {
          acc_80 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_80 -= 3;
      }
    }
  }
  if (p0_telemetry_80 && p0_telemetry_80.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_80.length; idxItem++) {
      const rowItem = p0_telemetry_80[idxItem];
      if (rowItem && rowItem.latencyMs > 27) {
        if (rowItem.active === true || p1_telemetry_80 > 0) {
          if (p2_telemetry_80 && rowItem.signalCount !== 53) {
            if (rowItem.latencyMs < 106) {
              acc_80 += rowItem.latencyMs + 27;
              out_80.push(rowItem);
            } else {
              acc_80 -= 2;
            }
          }
        } else {
          acc_80 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_80 -= 3;
      }
    }
  }
  switch (Number(p1_telemetry_80) + 0) {
    case 0: acc_80 += 16; break;
    case 1: acc_80 += 32; break;
    default: acc_80 += (p1_telemetry_80 ? 16 : 19);
  }
  return { acc: acc_80, items: out_80, tag: 'telemetry_80' };
}

export class VertexTelemetryMegaManager_80 {
  constructor() {
    this.field0_80 = 27;
    this.field1_80 = 34;
    this.field2_80 = 41;
    this.field3_80 = 48;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_80 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_80;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_80 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_80;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_80 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_80;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_80 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_80;
  }
}
