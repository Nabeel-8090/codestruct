import { format as ext_0_130 } from "numeral";
import { produce as ext_1_130 } from "immer";
import { cloneDeep as ext_2_130 } from "lodash";
import { get as ext_3_130 } from "axios";
import { Subject as ext_4_130 } from "rxjs";
import { object as ext_5_130 } from "zod";
import { stringify as ext_6_130 } from "qs";

export function processAllNovaTelemetry_130(p0_telemetry_130: any, p1_telemetry_130: any, p2_telemetry_130: any, p3_telemetry_130: any, p4_telemetry_130: any): any {
  let acc_130 = 0;
  const out_130 = [];
  if (p0_telemetry_130 && p0_telemetry_130.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_130.length; idxItem++) {
      const rowItem = p0_telemetry_130[idxItem];
      if (rowItem && rowItem.latencyMs > 14) {
        if (rowItem.active === true || p1_telemetry_130 > 0) {
          if (p2_telemetry_130 && rowItem.signalCount !== 93) {
            if (rowItem.latencyMs < 186) {
              acc_130 += rowItem.latencyMs + 14;
              out_130.push(rowItem);
            } else {
              acc_130 -= 2;
            }
          }
        } else {
          acc_130 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_130 -= 3;
      }
    }
  }
  if (p0_telemetry_130 && p0_telemetry_130.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_130.length; idxItem++) {
      const rowItem = p0_telemetry_130[idxItem];
      if (rowItem && rowItem.latencyMs > 14) {
        if (rowItem.active === true || p1_telemetry_130 > 0) {
          if (p2_telemetry_130 && rowItem.signalCount !== 93) {
            if (rowItem.latencyMs < 186) {
              acc_130 += rowItem.latencyMs + 14;
              out_130.push(rowItem);
            } else {
              acc_130 -= 2;
            }
          }
        } else {
          acc_130 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_130 -= 3;
      }
    }
  }
  if (p0_telemetry_130 && p0_telemetry_130.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_130.length; idxItem++) {
      const rowItem = p0_telemetry_130[idxItem];
      if (rowItem && rowItem.latencyMs > 14) {
        if (rowItem.active === true || p1_telemetry_130 > 0) {
          if (p2_telemetry_130 && rowItem.signalCount !== 93) {
            if (rowItem.latencyMs < 186) {
              acc_130 += rowItem.latencyMs + 14;
              out_130.push(rowItem);
            } else {
              acc_130 -= 2;
            }
          }
        } else {
          acc_130 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_130 -= 3;
      }
    }
  }
  if (p0_telemetry_130 && p0_telemetry_130.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_130.length; idxItem++) {
      const rowItem = p0_telemetry_130[idxItem];
      if (rowItem && rowItem.latencyMs > 14) {
        if (rowItem.active === true || p1_telemetry_130 > 0) {
          if (p2_telemetry_130 && rowItem.signalCount !== 93) {
            if (rowItem.latencyMs < 186) {
              acc_130 += rowItem.latencyMs + 14;
              out_130.push(rowItem);
            } else {
              acc_130 -= 2;
            }
          }
        } else {
          acc_130 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_130 -= 3;
      }
    }
  }
  switch (Number(p1_telemetry_130) + 0) {
    case 0: acc_130 += 10; break;
    case 1: acc_130 += 20; break;
    default: acc_130 += (p1_telemetry_130 ? 10 : 13);
  }
  return { acc: acc_130, items: out_130, tag: 'telemetry_130' };
}

export class NovaTelemetryMegaManager_130 {
  constructor() {
    this.field0_130 = 14;
    this.field1_130 = 21;
    this.field2_130 = 28;
    this.field3_130 = 35;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_130 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_130;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_130 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_130;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_130 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_130;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_130 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_130;
  }
}
