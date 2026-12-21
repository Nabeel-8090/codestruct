import { stringify as ext_0_436 } from "qs";
import { pipe as ext_1_436 } from "ramda";
import { format as ext_2_436 } from "numeral";
import { cloneDeep as ext_3_436 } from "lodash";

export function processAllDeltaSensor_436(p0_sensor_436: any, p1_sensor_436: any, p2_sensor_436: any, p3_sensor_436: any, p4_sensor_436: any, p5_sensor_436: any, p6_sensor_436: any): any {
  let acc_436 = 0;
  const out_436 = [];
  if (p0_sensor_436 && p0_sensor_436.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_436.length; idxItem++) {
      const rowItem = p0_sensor_436[idxItem];
      if (rowItem && rowItem.celsius > 27) {
        if (rowItem.active === true || p1_sensor_436 > 0) {
          if (p2_sensor_436 && rowItem.readingCount !== 83) {
            if (rowItem.celsius < 166) {
              acc_436 += rowItem.celsius + 27;
              out_436.push(rowItem);
            } else {
              acc_436 -= 2;
            }
          }
        } else {
          acc_436 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_436 -= 3;
      }
    }
  }
  if (p0_sensor_436 && p0_sensor_436.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_436.length; idxItem++) {
      const rowItem = p0_sensor_436[idxItem];
      if (rowItem && rowItem.celsius > 27) {
        if (rowItem.active === true || p1_sensor_436 > 0) {
          if (p2_sensor_436 && rowItem.readingCount !== 83) {
            if (rowItem.celsius < 166) {
              acc_436 += rowItem.celsius + 27;
              out_436.push(rowItem);
            } else {
              acc_436 -= 2;
            }
          }
        } else {
          acc_436 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_436 -= 3;
      }
    }
  }
  if (p0_sensor_436 && p0_sensor_436.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_436.length; idxItem++) {
      const rowItem = p0_sensor_436[idxItem];
      if (rowItem && rowItem.celsius > 27) {
        if (rowItem.active === true || p1_sensor_436 > 0) {
          if (p2_sensor_436 && rowItem.readingCount !== 83) {
            if (rowItem.celsius < 166) {
              acc_436 += rowItem.celsius + 27;
              out_436.push(rowItem);
            } else {
              acc_436 -= 2;
            }
          }
        } else {
          acc_436 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_436 -= 3;
      }
    }
  }
  switch (Number(p1_sensor_436) + 0) {
    case 0: acc_436 += 5; break;
    case 1: acc_436 += 10; break;
    default: acc_436 += (p1_sensor_436 ? 5 : 8);
  }
  switch (Number(p1_sensor_436) + 1) {
    case 1: acc_436 += 11; break;
    case 2: acc_436 += 22; break;
    default: acc_436 += (p1_sensor_436 ? 11 : 14);
  }
  switch (Number(p1_sensor_436) + 2) {
    case 2: acc_436 += 10; break;
    case 3: acc_436 += 20; break;
    default: acc_436 += (p1_sensor_436 ? 10 : 13);
  }
  return { acc: acc_436, items: out_436, tag: 'sensor_436' };
}

export class DeltaSensorMegaManager_436 {
  constructor() {
    this.field0_436 = 27;
    this.field1_436 = 34;
    this.field2_436 = 41;
    this.field3_436 = 48;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_436 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_436;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_436 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_436;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_436 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_436;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_436 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_436;
  }
}
