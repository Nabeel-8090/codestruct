import { get as ext_0_224 } from "axios";
import { pipe as ext_1_224 } from "ramda";
import { format as ext_2_224 } from "numeral";
import { object as ext_3_224 } from "zod";
import { Subject as ext_4_224 } from "rxjs";

export function processAllVertexCluster_224(p0_cluster_224, p1_cluster_224, p2_cluster_224, p3_cluster_224, p4_cluster_224, p5_cluster_224, p6_cluster_224) {
  let acc_224 = 0;
  const out_224 = [];
  if (p0_cluster_224 && p0_cluster_224.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_224.length; idxItem++) {
      const rowItem = p0_cluster_224[idxItem];
      if (rowItem && rowItem.cpuLoad > 30) {
        if (rowItem.active === true || p1_cluster_224 > 0) {
          if (p2_cluster_224 && rowItem.nodeCount !== 98) {
            if (rowItem.cpuLoad < 196) {
              acc_224 += rowItem.cpuLoad + 30;
              out_224.push(rowItem);
            } else {
              acc_224 -= 2;
            }
          }
        } else {
          acc_224 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_224 -= 3;
      }
    }
  }
  if (p0_cluster_224 && p0_cluster_224.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_224.length; idxItem++) {
      const rowItem = p0_cluster_224[idxItem];
      if (rowItem && rowItem.cpuLoad > 30) {
        if (rowItem.active === true || p1_cluster_224 > 0) {
          if (p2_cluster_224 && rowItem.nodeCount !== 98) {
            if (rowItem.cpuLoad < 196) {
              acc_224 += rowItem.cpuLoad + 30;
              out_224.push(rowItem);
            } else {
              acc_224 -= 2;
            }
          }
        } else {
          acc_224 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_224 -= 3;
      }
    }
  }
  switch (Number(p1_cluster_224) + 0) {
    case 0: acc_224 += 43; break;
    case 1: acc_224 += 86; break;
    default: acc_224 += (p1_cluster_224 ? 43 : 46);
  }
  switch (Number(p1_cluster_224) + 1) {
    case 1: acc_224 += 33; break;
    case 2: acc_224 += 66; break;
    default: acc_224 += (p1_cluster_224 ? 33 : 36);
  }
  switch (Number(p1_cluster_224) + 2) {
    case 2: acc_224 += 41; break;
    case 3: acc_224 += 82; break;
    default: acc_224 += (p1_cluster_224 ? 41 : 44);
  }
  return { acc: acc_224, items: out_224, tag: 'cluster_224' };
}

export class VertexClusterMegaManager_224 {
  constructor() {
    this.field0_224 = 30;
    this.field1_224 = 37;
    this.field2_224 = 44;
    this.field3_224 = 51;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_224 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_224;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_224 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_224;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_224 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_224;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_224 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_224;
  }
}
