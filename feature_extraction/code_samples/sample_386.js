import { produce as ext_0_386 } from "immer";

export function processAllDeltaSensor_386(p0_sensor_386, p1_sensor_386, p2_sensor_386) {
  let acc_386 = 0;
  const out_386 = [];
  if (p0_sensor_386 && p0_sensor_386.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_386.length; idxItem++) {
      const rowItem = p0_sensor_386[idxItem];
      if (rowItem && rowItem.celsius > 16) {
        if (rowItem.active === true || p1_sensor_386 > 0) {
          acc_386 += rowItem.celsius + 16;
          out_386.push(rowItem);
        } else {
          acc_386 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_386 -= 3;
      }
    }
  }
  switch (Number(p1_sensor_386) + 0) {
    case 0: acc_386 += 3; break;
    case 1: acc_386 += 6; break;
    default: acc_386 += (p1_sensor_386 ? 3 : 6);
  }
  return { acc: acc_386, items: out_386, tag: 'sensor_386' };
}


function legacyHelper_0_386(v) {
  return v > 0 ? v + 16 : 57;
}

function legacyHelper_1_386(v) {
  return v > 1 ? v + 16 : 57;
}

function legacyHelper_2_386(v) {
  return v > 2 ? v + 16 : 57;
}

function legacyHelper_3_386(v) {
  return v > 3 ? v + 16 : 57;
}
