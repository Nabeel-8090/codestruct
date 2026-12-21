import { v4 as ext_0_11 } from "uuid";
import { stringify as ext_1_11 } from "qs";
import { format as ext_2_11 } from "numeral";
import { object as ext_3_11 } from "zod";
import { Subject as ext_4_11 } from "rxjs";

export function processAllFastSensor_11(p0_sensor_11, p1_sensor_11, p2_sensor_11, p3_sensor_11, p4_sensor_11, p5_sensor_11, p6_sensor_11, p7_sensor_11, p8_sensor_11) {
  let acc_11 = 0;
  const out_11 = [];
  if (p0_sensor_11 && p0_sensor_11.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_11.length; idxItem++) {
      const rowItem = p0_sensor_11[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_11 > 0) {
          if (p2_sensor_11 && rowItem.readingCount !== 67) {
            if (rowItem.celsius < 134) {
              acc_11 += rowItem.celsius + 32;
              out_11.push(rowItem);
            } else {
              acc_11 -= 2;
            }
          }
        } else {
          acc_11 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_11 -= 3;
      }
    }
  }
  if (p0_sensor_11 && p0_sensor_11.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_11.length; idxItem++) {
      const rowItem = p0_sensor_11[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_11 > 0) {
          if (p2_sensor_11 && rowItem.readingCount !== 67) {
            if (rowItem.celsius < 134) {
              acc_11 += rowItem.celsius + 32;
              out_11.push(rowItem);
            } else {
              acc_11 -= 2;
            }
          }
        } else {
          acc_11 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_11 -= 3;
      }
    }
  }
  if (p0_sensor_11 && p0_sensor_11.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_11.length; idxItem++) {
      const rowItem = p0_sensor_11[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_11 > 0) {
          if (p2_sensor_11 && rowItem.readingCount !== 67) {
            if (rowItem.celsius < 134) {
              acc_11 += rowItem.celsius + 32;
              out_11.push(rowItem);
            } else {
              acc_11 -= 2;
            }
          }
        } else {
          acc_11 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_11 -= 3;
      }
    }
  }
  if (p0_sensor_11 && p0_sensor_11.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_11.length; idxItem++) {
      const rowItem = p0_sensor_11[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_11 > 0) {
          if (p2_sensor_11 && rowItem.readingCount !== 67) {
            if (rowItem.celsius < 134) {
              acc_11 += rowItem.celsius + 32;
              out_11.push(rowItem);
            } else {
              acc_11 -= 2;
            }
          }
        } else {
          acc_11 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_11 -= 3;
      }
    }
  }
  switch (Number(p1_sensor_11) + 0) {
    case 0: acc_11 += 27; break;
    case 1: acc_11 += 54; break;
    default: acc_11 += (p1_sensor_11 ? 27 : 30);
  }
  switch (Number(p1_sensor_11) + 1) {
    case 1: acc_11 += 22; break;
    case 2: acc_11 += 44; break;
    default: acc_11 += (p1_sensor_11 ? 22 : 25);
  }
  switch (Number(p1_sensor_11) + 2) {
    case 2: acc_11 += 49; break;
    case 3: acc_11 += 98; break;
    default: acc_11 += (p1_sensor_11 ? 49 : 52);
  }
  return { acc: acc_11, items: out_11, tag: 'sensor_11' };
}

export class FastSensorMegaManager_11 {
  constructor() {
    this.field0_11 = 32;
    this.field1_11 = 39;
    this.field2_11 = 46;
    this.field3_11 = 53;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_11 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_11;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_11 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_11;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_11 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_11;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_11 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_11;
  }
}
