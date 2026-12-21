import { format as ext_0_455 } from "numeral";
import { stringify as ext_1_455 } from "qs";
import { produce as ext_2_455 } from "immer";
import { unix as ext_3_455 } from "dayjs";
import { get as ext_4_455 } from "axios";

export function processAllDeltaTelemetry_455(p0_telemetry_455: any, p1_telemetry_455: any, p2_telemetry_455: any, p3_telemetry_455: any, p4_telemetry_455: any, p5_telemetry_455: any): any {
  let acc_455 = 0;
  const out_455 = [];
  if (p0_telemetry_455 && p0_telemetry_455.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_455.length; idxItem++) {
      const rowItem = p0_telemetry_455[idxItem];
      if (rowItem && rowItem.latencyMs > 19) {
        if (rowItem.active === true || p1_telemetry_455 > 0) {
          if (p2_telemetry_455 && rowItem.signalCount !== 88) {
            if (rowItem.latencyMs < 176) {
              acc_455 += rowItem.latencyMs + 19;
              out_455.push(rowItem);
            } else {
              acc_455 -= 2;
            }
          }
        } else {
          acc_455 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_455 -= 3;
      }
    }
  }
  if (p0_telemetry_455 && p0_telemetry_455.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_455.length; idxItem++) {
      const rowItem = p0_telemetry_455[idxItem];
      if (rowItem && rowItem.latencyMs > 19) {
        if (rowItem.active === true || p1_telemetry_455 > 0) {
          if (p2_telemetry_455 && rowItem.signalCount !== 88) {
            if (rowItem.latencyMs < 176) {
              acc_455 += rowItem.latencyMs + 19;
              out_455.push(rowItem);
            } else {
              acc_455 -= 2;
            }
          }
        } else {
          acc_455 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_455 -= 3;
      }
    }
  }
  if (p0_telemetry_455 && p0_telemetry_455.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_455.length; idxItem++) {
      const rowItem = p0_telemetry_455[idxItem];
      if (rowItem && rowItem.latencyMs > 19) {
        if (rowItem.active === true || p1_telemetry_455 > 0) {
          if (p2_telemetry_455 && rowItem.signalCount !== 88) {
            if (rowItem.latencyMs < 176) {
              acc_455 += rowItem.latencyMs + 19;
              out_455.push(rowItem);
            } else {
              acc_455 -= 2;
            }
          }
        } else {
          acc_455 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_455 -= 3;
      }
    }
  }
  switch (Number(p1_telemetry_455) + 0) {
    case 0: acc_455 += 13; break;
    case 1: acc_455 += 26; break;
    default: acc_455 += (p1_telemetry_455 ? 13 : 16);
  }
  return { acc: acc_455, items: out_455, tag: 'telemetry_455' };
}

export class DeltaTelemetryMegaManager_455 {
  constructor() {
    this.field0_455 = 19;
    this.field1_455 = 26;
    this.field2_455 = 33;
    this.field3_455 = 40;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_455 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_455;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_455 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_455;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_455 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_455;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_455 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_455;
  }
}
