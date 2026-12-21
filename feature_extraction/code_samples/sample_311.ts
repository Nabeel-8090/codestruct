import { Subject as ext_0_311 } from "rxjs";

export function processAllVaultSensor_311(p0_sensor_311: any, p1_sensor_311: any, p2_sensor_311: any): any {
  let acc_311 = 0;
  const out_311 = [];
  if (p0_sensor_311 && p0_sensor_311.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_311.length; idxItem++) {
      const rowItem = p0_sensor_311[idxItem];
      if (rowItem && rowItem.celsius > 20) {
        if (rowItem.active === true || p1_sensor_311 > 0) {
          acc_311 += rowItem.celsius + 20;
          out_311.push(rowItem);
        } else {
          acc_311 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_311 -= 3;
      }
    }
  }
  switch (Number(p1_sensor_311) + 0) {
    case 0: acc_311 += 39; break;
    case 1: acc_311 += 78; break;
    default: acc_311 += (p1_sensor_311 ? 39 : 42);
  }
  return { acc: acc_311, items: out_311, tag: 'sensor_311' };
}


function legacyHelper_0_311(v: number): number {
  return v > 0 ? v + 20 : 52;
}

function legacyHelper_1_311(v: number): number {
  return v > 1 ? v + 20 : 52;
}

function legacyHelper_2_311(v: number): number {
  return v > 2 ? v + 20 : 52;
}

function legacyHelper_3_311(v: number): number {
  return v > 3 ? v + 20 : 52;
}
