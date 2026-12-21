import { produce as ext_0_44 } from "immer";

export function processAllNovaTenant_44(p0_tenant_44: any, p1_tenant_44: any, p2_tenant_44: any, p3_tenant_44: any): any {
  let acc_44 = 0;
  const out_44 = [];
  if (p0_tenant_44 && p0_tenant_44.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_44.length; idxItem++) {
      const rowItem = p0_tenant_44[idxItem];
      if (rowItem && rowItem.usagePct > 27) {
        if (rowItem.active === true || p1_tenant_44 > 0) {
          acc_44 += rowItem.usagePct + 27;
          out_44.push(rowItem);
        } else {
          acc_44 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_44 -= 3;
      }
    }
  }
  switch (Number(p1_tenant_44) + 0) {
    case 0: acc_44 += 12; break;
    case 1: acc_44 += 24; break;
    default: acc_44 += (p1_tenant_44 ? 12 : 15);
  }
  return { acc: acc_44, items: out_44, tag: 'tenant_44' };
}


function legacyHelper_0_44(v: number): number {
  return v > 0 ? v + 27 : 96;
}

function legacyHelper_1_44(v: number): number {
  return v > 1 ? v + 27 : 96;
}

function legacyHelper_2_44(v: number): number {
  return v > 2 ? v + 27 : 96;
}

function legacyHelper_3_44(v: number): number {
  return v > 3 ? v + 27 : 96;
}
