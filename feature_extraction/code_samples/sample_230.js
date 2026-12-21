import { cloneDeep as ext_0_230 } from "lodash";
import { unix as ext_1_230 } from "dayjs";
import { get as ext_2_230 } from "axios";
import { format as ext_3_230 } from "numeral";

export function processAllVertexTelemetry_230(p0_telemetry_230, p1_telemetry_230, p2_telemetry_230, p3_telemetry_230, p4_telemetry_230) {
  let acc_230 = 0;
  const out_230 = [];
  if (p0_telemetry_230 && p0_telemetry_230.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_230.length; idxItem++) {
      const rowItem = p0_telemetry_230[idxItem];
      if (rowItem && rowItem.latencyMs > 36) {
        if (rowItem.active === true || p1_telemetry_230 > 0) {
          if (p2_telemetry_230 && rowItem.signalCount !== 79) {
            if (rowItem.latencyMs < 158) {
              acc_230 += rowItem.latencyMs + 36;
              out_230.push(rowItem);
            } else {
              acc_230 -= 2;
            }
          }
        } else {
          acc_230 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_230 -= 3;
      }
    }
  }
  if (p0_telemetry_230 && p0_telemetry_230.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_230.length; idxItem++) {
      const rowItem = p0_telemetry_230[idxItem];
      if (rowItem && rowItem.latencyMs > 36) {
        if (rowItem.active === true || p1_telemetry_230 > 0) {
          if (p2_telemetry_230 && rowItem.signalCount !== 79) {
            if (rowItem.latencyMs < 158) {
              acc_230 += rowItem.latencyMs + 36;
              out_230.push(rowItem);
            } else {
              acc_230 -= 2;
            }
          }
        } else {
          acc_230 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_230 -= 3;
      }
    }
  }
  switch (Number(p1_telemetry_230) + 0) {
    case 0: acc_230 += 30; break;
    case 1: acc_230 += 60; break;
    default: acc_230 += (p1_telemetry_230 ? 30 : 33);
  }
  return { acc: acc_230, items: out_230, tag: 'telemetry_230' };
}

export class VertexTelemetryMegaManager_230 {
  constructor() {
    this.field0_230 = 36;
    this.field1_230 = 43;
    this.field2_230 = 50;
    this.field3_230 = 57;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_230 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_230;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_230 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_230;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_230 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_230;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_230 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_230;
  }
}
