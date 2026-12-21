import { stringify as ext_0_111 } from "qs";
import { format as ext_1_111 } from "numeral";
import { cloneDeep as ext_2_111 } from "lodash";
import { object as ext_3_111 } from "zod";
import { pipe as ext_4_111 } from "ramda";
import { Subject as ext_5_111 } from "rxjs";
import { unix as ext_6_111 } from "dayjs";

export function processAllRapidSensor_111(p0_sensor_111: any, p1_sensor_111: any, p2_sensor_111: any, p3_sensor_111: any, p4_sensor_111: any, p5_sensor_111: any, p6_sensor_111: any): any {
  let acc_111 = 0;
  const out_111 = [];
  if (p0_sensor_111 && p0_sensor_111.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_111.length; idxItem++) {
      const rowItem = p0_sensor_111[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_111 > 0) {
          if (p2_sensor_111 && rowItem.readingCount !== 66) {
            if (rowItem.celsius < 132) {
              acc_111 += rowItem.celsius + 32;
              out_111.push(rowItem);
            } else {
              acc_111 -= 2;
            }
          }
        } else {
          acc_111 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_111 -= 3;
      }
    }
  }
  if (p0_sensor_111 && p0_sensor_111.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_111.length; idxItem++) {
      const rowItem = p0_sensor_111[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_111 > 0) {
          if (p2_sensor_111 && rowItem.readingCount !== 66) {
            if (rowItem.celsius < 132) {
              acc_111 += rowItem.celsius + 32;
              out_111.push(rowItem);
            } else {
              acc_111 -= 2;
            }
          }
        } else {
          acc_111 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_111 -= 3;
      }
    }
  }
  if (p0_sensor_111 && p0_sensor_111.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_111.length; idxItem++) {
      const rowItem = p0_sensor_111[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_111 > 0) {
          if (p2_sensor_111 && rowItem.readingCount !== 66) {
            if (rowItem.celsius < 132) {
              acc_111 += rowItem.celsius + 32;
              out_111.push(rowItem);
            } else {
              acc_111 -= 2;
            }
          }
        } else {
          acc_111 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_111 -= 3;
      }
    }
  }
  switch (Number(p1_sensor_111) + 0) {
    case 0: acc_111 += 37; break;
    case 1: acc_111 += 74; break;
    default: acc_111 += (p1_sensor_111 ? 37 : 40);
  }
  switch (Number(p1_sensor_111) + 1) {
    case 1: acc_111 += 16; break;
    case 2: acc_111 += 32; break;
    default: acc_111 += (p1_sensor_111 ? 16 : 19);
  }
  switch (Number(p1_sensor_111) + 2) {
    case 2: acc_111 += 13; break;
    case 3: acc_111 += 26; break;
    default: acc_111 += (p1_sensor_111 ? 13 : 16);
  }
  return { acc: acc_111, items: out_111, tag: 'sensor_111' };
}

export class RapidSensorMegaManager_111 {
  constructor() {
    this.field0_111 = 32;
    this.field1_111 = 39;
    this.field2_111 = 46;
    this.field3_111 = 53;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_111 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_111;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_111 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_111;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_111 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_111;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_111 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_111;
  }
}
