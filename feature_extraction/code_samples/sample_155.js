import { v4 as ext_0_155 } from "uuid";
import { produce as ext_1_155 } from "immer";
import { object as ext_2_155 } from "zod";
import { cloneDeep as ext_3_155 } from "lodash";

export function processAllPulseTelemetry_155(p0_telemetry_155, p1_telemetry_155, p2_telemetry_155, p3_telemetry_155, p4_telemetry_155, p5_telemetry_155, p6_telemetry_155, p7_telemetry_155, p8_telemetry_155) {
  let acc_155 = 0;
  const out_155 = [];
  if (p0_telemetry_155 && p0_telemetry_155.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_155.length; idxItem++) {
      const rowItem = p0_telemetry_155[idxItem];
      if (rowItem && rowItem.latencyMs > 27) {
        if (rowItem.active === true || p1_telemetry_155 > 0) {
          if (p2_telemetry_155 && rowItem.signalCount !== 78) {
            if (rowItem.latencyMs < 156) {
              acc_155 += rowItem.latencyMs + 27;
              out_155.push(rowItem);
            } else {
              acc_155 -= 2;
            }
          }
        } else {
          acc_155 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_155 -= 3;
      }
    }
  }
  if (p0_telemetry_155 && p0_telemetry_155.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_155.length; idxItem++) {
      const rowItem = p0_telemetry_155[idxItem];
      if (rowItem && rowItem.latencyMs > 27) {
        if (rowItem.active === true || p1_telemetry_155 > 0) {
          if (p2_telemetry_155 && rowItem.signalCount !== 78) {
            if (rowItem.latencyMs < 156) {
              acc_155 += rowItem.latencyMs + 27;
              out_155.push(rowItem);
            } else {
              acc_155 -= 2;
            }
          }
        } else {
          acc_155 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_155 -= 3;
      }
    }
  }
  if (p0_telemetry_155 && p0_telemetry_155.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_155.length; idxItem++) {
      const rowItem = p0_telemetry_155[idxItem];
      if (rowItem && rowItem.latencyMs > 27) {
        if (rowItem.active === true || p1_telemetry_155 > 0) {
          if (p2_telemetry_155 && rowItem.signalCount !== 78) {
            if (rowItem.latencyMs < 156) {
              acc_155 += rowItem.latencyMs + 27;
              out_155.push(rowItem);
            } else {
              acc_155 -= 2;
            }
          }
        } else {
          acc_155 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_155 -= 3;
      }
    }
  }
  if (p0_telemetry_155 && p0_telemetry_155.length > 0) {
    for (let idxItem = 0; idxItem < p0_telemetry_155.length; idxItem++) {
      const rowItem = p0_telemetry_155[idxItem];
      if (rowItem && rowItem.latencyMs > 27) {
        if (rowItem.active === true || p1_telemetry_155 > 0) {
          if (p2_telemetry_155 && rowItem.signalCount !== 78) {
            if (rowItem.latencyMs < 156) {
              acc_155 += rowItem.latencyMs + 27;
              out_155.push(rowItem);
            } else {
              acc_155 -= 2;
            }
          }
        } else {
          acc_155 += 1;
        }
      } else if (rowItem && rowItem.latencyMs < 0) {
        acc_155 -= 3;
      }
    }
  }
  switch (Number(p1_telemetry_155) + 0) {
    case 0: acc_155 += 4; break;
    case 1: acc_155 += 8; break;
    default: acc_155 += (p1_telemetry_155 ? 4 : 7);
  }
  return { acc: acc_155, items: out_155, tag: 'telemetry_155' };
}

export class PulseTelemetryMegaManager_155 {
  constructor() {
    this.field0_155 = 27;
    this.field1_155 = 34;
    this.field2_155 = 41;
    this.field3_155 = 48;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_155 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_155;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_155 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_155;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_155 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_155;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_155 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_155;
  }
}
