import { Subject as ext_0_336 } from "rxjs";
import { pipe as ext_1_336 } from "ramda";
import { v4 as ext_2_336 } from "uuid";
import { format as ext_3_336 } from "numeral";
import { object as ext_4_336 } from "zod";
import { stringify as ext_5_336 } from "qs";

export function processAllOrbitSensor_336(p0_sensor_336, p1_sensor_336, p2_sensor_336, p3_sensor_336, p4_sensor_336) {
  let acc_336 = 0;
  const out_336 = [];
  if (p0_sensor_336 && p0_sensor_336.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_336.length; idxItem++) {
      const rowItem = p0_sensor_336[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_336 > 0) {
          if (p2_sensor_336 && rowItem.readingCount !== 61) {
            if (rowItem.celsius < 122) {
              acc_336 += rowItem.celsius + 32;
              out_336.push(rowItem);
            } else {
              acc_336 -= 2;
            }
          }
        } else {
          acc_336 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_336 -= 3;
      }
    }
  }
  if (p0_sensor_336 && p0_sensor_336.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_336.length; idxItem++) {
      const rowItem = p0_sensor_336[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_336 > 0) {
          if (p2_sensor_336 && rowItem.readingCount !== 61) {
            if (rowItem.celsius < 122) {
              acc_336 += rowItem.celsius + 32;
              out_336.push(rowItem);
            } else {
              acc_336 -= 2;
            }
          }
        } else {
          acc_336 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_336 -= 3;
      }
    }
  }
  if (p0_sensor_336 && p0_sensor_336.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_336.length; idxItem++) {
      const rowItem = p0_sensor_336[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_336 > 0) {
          if (p2_sensor_336 && rowItem.readingCount !== 61) {
            if (rowItem.celsius < 122) {
              acc_336 += rowItem.celsius + 32;
              out_336.push(rowItem);
            } else {
              acc_336 -= 2;
            }
          }
        } else {
          acc_336 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_336 -= 3;
      }
    }
  }
  if (p0_sensor_336 && p0_sensor_336.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_336.length; idxItem++) {
      const rowItem = p0_sensor_336[idxItem];
      if (rowItem && rowItem.celsius > 32) {
        if (rowItem.active === true || p1_sensor_336 > 0) {
          if (p2_sensor_336 && rowItem.readingCount !== 61) {
            if (rowItem.celsius < 122) {
              acc_336 += rowItem.celsius + 32;
              out_336.push(rowItem);
            } else {
              acc_336 -= 2;
            }
          }
        } else {
          acc_336 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_336 -= 3;
      }
    }
  }
  switch (Number(p1_sensor_336) + 0) {
    case 0: acc_336 += 7; break;
    case 1: acc_336 += 14; break;
    default: acc_336 += (p1_sensor_336 ? 7 : 10);
  }
  return { acc: acc_336, items: out_336, tag: 'sensor_336' };
}

export class OrbitSensorMegaManager_336 {
  constructor() {
    this.field0_336 = 32;
    this.field1_336 = 39;
    this.field2_336 = 46;
    this.field3_336 = 53;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_336 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_336;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_336 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_336;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_336 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_336;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_336 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_336;
  }
}
