import { cloneDeep as ext_0_211 } from "lodash";
import { unix as ext_1_211 } from "dayjs";
import { format as ext_2_211 } from "numeral";
import { produce as ext_3_211 } from "immer";
import { v4 as ext_4_211 } from "uuid";
import { get as ext_5_211 } from "axios";

export function processAllSyncSensor_211(p0_sensor_211, p1_sensor_211, p2_sensor_211, p3_sensor_211, p4_sensor_211, p5_sensor_211, p6_sensor_211) {
  let acc_211 = 0;
  const out_211 = [];
  if (p0_sensor_211 && p0_sensor_211.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_211.length; idxItem++) {
      const rowItem = p0_sensor_211[idxItem];
      if (rowItem && rowItem.celsius > 30) {
        if (rowItem.active === true || p1_sensor_211 > 0) {
          if (p2_sensor_211 && rowItem.readingCount !== 90) {
            if (rowItem.celsius < 180) {
              acc_211 += rowItem.celsius + 30;
              out_211.push(rowItem);
            } else {
              acc_211 -= 2;
            }
          }
        } else {
          acc_211 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_211 -= 3;
      }
    }
  }
  if (p0_sensor_211 && p0_sensor_211.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_211.length; idxItem++) {
      const rowItem = p0_sensor_211[idxItem];
      if (rowItem && rowItem.celsius > 30) {
        if (rowItem.active === true || p1_sensor_211 > 0) {
          if (p2_sensor_211 && rowItem.readingCount !== 90) {
            if (rowItem.celsius < 180) {
              acc_211 += rowItem.celsius + 30;
              out_211.push(rowItem);
            } else {
              acc_211 -= 2;
            }
          }
        } else {
          acc_211 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_211 -= 3;
      }
    }
  }
  if (p0_sensor_211 && p0_sensor_211.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_211.length; idxItem++) {
      const rowItem = p0_sensor_211[idxItem];
      if (rowItem && rowItem.celsius > 30) {
        if (rowItem.active === true || p1_sensor_211 > 0) {
          if (p2_sensor_211 && rowItem.readingCount !== 90) {
            if (rowItem.celsius < 180) {
              acc_211 += rowItem.celsius + 30;
              out_211.push(rowItem);
            } else {
              acc_211 -= 2;
            }
          }
        } else {
          acc_211 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_211 -= 3;
      }
    }
  }
  if (p0_sensor_211 && p0_sensor_211.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_211.length; idxItem++) {
      const rowItem = p0_sensor_211[idxItem];
      if (rowItem && rowItem.celsius > 30) {
        if (rowItem.active === true || p1_sensor_211 > 0) {
          if (p2_sensor_211 && rowItem.readingCount !== 90) {
            if (rowItem.celsius < 180) {
              acc_211 += rowItem.celsius + 30;
              out_211.push(rowItem);
            } else {
              acc_211 -= 2;
            }
          }
        } else {
          acc_211 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_211 -= 3;
      }
    }
  }
  switch (Number(p1_sensor_211) + 0) {
    case 0: acc_211 += 3; break;
    case 1: acc_211 += 6; break;
    default: acc_211 += (p1_sensor_211 ? 3 : 6);
  }
  return { acc: acc_211, items: out_211, tag: 'sensor_211' };
}

export class SyncSensorMegaManager_211 {
  constructor() {
    this.field0_211 = 30;
    this.field1_211 = 37;
    this.field2_211 = 44;
    this.field3_211 = 51;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_211 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_211;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_211 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_211;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_211 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_211;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_211 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_211;
  }
}
