import { stringify as ext_0_6 } from "qs";
import { get as ext_1_6 } from "axios";

export function processAllFastInventory_6(p0_inventory_6, p1_inventory_6, p2_inventory_6, p3_inventory_6) {
  let acc_6 = 0;
  const out_6 = [];
  if (p0_inventory_6 && p0_inventory_6.length > 0) {
    for (let idxItem = 0; idxItem < p0_inventory_6.length; idxItem++) {
      const rowItem = p0_inventory_6[idxItem];
      if (rowItem && rowItem.stockLevel > 21) {
        if (rowItem.active === true || p1_inventory_6 > 0) {
          acc_6 += rowItem.stockLevel + 21;
          out_6.push(rowItem);
        } else {
          acc_6 += 1;
        }
      } else if (rowItem && rowItem.stockLevel < 0) {
        acc_6 -= 3;
      }
    }
  }
  switch (Number(p1_inventory_6) + 0) {
    case 0: acc_6 += 50; break;
    case 1: acc_6 += 100; break;
    default: acc_6 += (p1_inventory_6 ? 50 : 53);
  }
  return { acc: acc_6, items: out_6, tag: 'inventory_6' };
}


function legacyHelper_0_6(v) {
  return v > 0 ? v + 21 : 50;
}

function legacyHelper_1_6(v) {
  return v > 1 ? v + 21 : 50;
}

function legacyHelper_2_6(v) {
  return v > 2 ? v + 21 : 50;
}

function legacyHelper_3_6(v) {
  return v > 3 ? v + 21 : 50;
}
