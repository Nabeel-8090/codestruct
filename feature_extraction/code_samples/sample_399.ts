import { format as ext_0_399 } from "numeral";
import { unix as ext_1_399 } from "dayjs";
import { v4 as ext_2_399 } from "uuid";
import { stringify as ext_3_399 } from "qs";
import { pipe as ext_4_399 } from "ramda";

export function processAllAnchorCluster_399(p0_cluster_399: any, p1_cluster_399: any, p2_cluster_399: any, p3_cluster_399: any, p4_cluster_399: any, p5_cluster_399: any, p6_cluster_399: any, p7_cluster_399: any): any {
  let acc_399 = 0;
  const out_399 = [];
  if (p0_cluster_399 && p0_cluster_399.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_399.length; idxItem++) {
      const rowItem = p0_cluster_399[idxItem];
      if (rowItem && rowItem.cpuLoad > 17) {
        if (rowItem.active === true || p1_cluster_399 > 0) {
          if (p2_cluster_399 && rowItem.nodeCount !== 92) {
            if (rowItem.cpuLoad < 184) {
              acc_399 += rowItem.cpuLoad + 17;
              out_399.push(rowItem);
            } else {
              acc_399 -= 2;
            }
          }
        } else {
          acc_399 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_399 -= 3;
      }
    }
  }
  if (p0_cluster_399 && p0_cluster_399.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_399.length; idxItem++) {
      const rowItem = p0_cluster_399[idxItem];
      if (rowItem && rowItem.cpuLoad > 17) {
        if (rowItem.active === true || p1_cluster_399 > 0) {
          if (p2_cluster_399 && rowItem.nodeCount !== 92) {
            if (rowItem.cpuLoad < 184) {
              acc_399 += rowItem.cpuLoad + 17;
              out_399.push(rowItem);
            } else {
              acc_399 -= 2;
            }
          }
        } else {
          acc_399 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_399 -= 3;
      }
    }
  }
  if (p0_cluster_399 && p0_cluster_399.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_399.length; idxItem++) {
      const rowItem = p0_cluster_399[idxItem];
      if (rowItem && rowItem.cpuLoad > 17) {
        if (rowItem.active === true || p1_cluster_399 > 0) {
          if (p2_cluster_399 && rowItem.nodeCount !== 92) {
            if (rowItem.cpuLoad < 184) {
              acc_399 += rowItem.cpuLoad + 17;
              out_399.push(rowItem);
            } else {
              acc_399 -= 2;
            }
          }
        } else {
          acc_399 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_399 -= 3;
      }
    }
  }
  switch (Number(p1_cluster_399) + 0) {
    case 0: acc_399 += 20; break;
    case 1: acc_399 += 40; break;
    default: acc_399 += (p1_cluster_399 ? 20 : 23);
  }
  return { acc: acc_399, items: out_399, tag: 'cluster_399' };
}

export class AnchorClusterMegaManager_399 {
  constructor() {
    this.field0_399 = 17;
    this.field1_399 = 24;
    this.field2_399 = 31;
    this.field3_399 = 38;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_399 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_399;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_399 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_399;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_399 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_399;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_399 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_399;
  }
}
