import { pipe as ext_0_299 } from "ramda";

export function processAllSyncCluster_299(p0_cluster_299: any, p1_cluster_299: any, p2_cluster_299: any, p3_cluster_299: any): any {
  let acc_299 = 0;
  const out_299 = [];
  if (p0_cluster_299 && p0_cluster_299.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_299.length; idxItem++) {
      const rowItem = p0_cluster_299[idxItem];
      if (rowItem && rowItem.cpuLoad > 18) {
        if (rowItem.active === true || p1_cluster_299 > 0) {
          acc_299 += rowItem.cpuLoad + 18;
          out_299.push(rowItem);
        } else {
          acc_299 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_299 -= 3;
      }
    }
  }
  switch (Number(p1_cluster_299) + 0) {
    case 0: acc_299 += 39; break;
    case 1: acc_299 += 78; break;
    default: acc_299 += (p1_cluster_299 ? 39 : 42);
  }
  return { acc: acc_299, items: out_299, tag: 'cluster_299' };
}


function legacyHelper_0_299(v: number): number {
  return v > 0 ? v + 18 : 76;
}

function legacyHelper_1_299(v: number): number {
  return v > 1 ? v + 18 : 76;
}

function legacyHelper_2_299(v: number): number {
  return v > 2 ? v + 18 : 76;
}

function legacyHelper_3_299(v: number): number {
  return v > 3 ? v + 18 : 76;
}
