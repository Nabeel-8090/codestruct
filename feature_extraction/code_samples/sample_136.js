import { produce as ext_0_136 } from "immer";
import { unix as ext_1_136 } from "dayjs";

export function processAllAtlasSensor_136(p0_sensor_136, p1_sensor_136) {
  let acc_136 = 0;
  const out_136 = [];
  if (p0_sensor_136 && p0_sensor_136.length > 0) {
    for (let idxItem = 0; idxItem < p0_sensor_136.length; idxItem++) {
      const rowItem = p0_sensor_136[idxItem];
      if (rowItem && rowItem.celsius > 27) {
        if (rowItem.active === true || p1_sensor_136 > 0) {
          acc_136 += rowItem.celsius + 27;
          out_136.push(rowItem);
        } else {
          acc_136 += 1;
        }
      } else if (rowItem && rowItem.celsius < 0) {
        acc_136 -= 3;
      }
    }
  }
  switch (Number(p1_sensor_136) + 0) {
    case 0: acc_136 += 38; break;
    case 1: acc_136 += 76; break;
    default: acc_136 += (p1_sensor_136 ? 38 : 41);
  }
  return { acc: acc_136, items: out_136, tag: 'sensor_136' };
}


function legacyHelper_0_136(v) {
  return v > 0 ? v + 27 : 93;
}

function legacyHelper_1_136(v) {
  return v > 1 ? v + 27 : 93;
}

function legacyHelper_2_136(v) {
  return v > 2 ? v + 27 : 93;
}

function legacyHelper_3_136(v) {
  return v > 3 ? v + 27 : 93;
}
