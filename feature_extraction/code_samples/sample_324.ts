import { format as ext_0_324 } from "numeral";
import { Subject as ext_1_324 } from "rxjs";
import { pipe as ext_2_324 } from "ramda";
import { produce as ext_3_324 } from "immer";

export function processAllGridCluster_324(p0_cluster_324: any, p1_cluster_324: any, p2_cluster_324: any, p3_cluster_324: any, p4_cluster_324: any): any {
  let acc_324 = 0;
  const out_324 = [];
  if (p0_cluster_324 && p0_cluster_324.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_324.length; idxItem++) {
      const rowItem = p0_cluster_324[idxItem];
      if (rowItem && rowItem.cpuLoad > 34) {
        if (rowItem.active === true || p1_cluster_324 > 0) {
          if (p2_cluster_324 && rowItem.nodeCount !== 92) {
            if (rowItem.cpuLoad < 184) {
              acc_324 += rowItem.cpuLoad + 34;
              out_324.push(rowItem);
            } else {
              acc_324 -= 2;
            }
          }
        } else {
          acc_324 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_324 -= 3;
      }
    }
  }
  if (p0_cluster_324 && p0_cluster_324.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_324.length; idxItem++) {
      const rowItem = p0_cluster_324[idxItem];
      if (rowItem && rowItem.cpuLoad > 34) {
        if (rowItem.active === true || p1_cluster_324 > 0) {
          if (p2_cluster_324 && rowItem.nodeCount !== 92) {
            if (rowItem.cpuLoad < 184) {
              acc_324 += rowItem.cpuLoad + 34;
              out_324.push(rowItem);
            } else {
              acc_324 -= 2;
            }
          }
        } else {
          acc_324 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_324 -= 3;
      }
    }
  }
  if (p0_cluster_324 && p0_cluster_324.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_324.length; idxItem++) {
      const rowItem = p0_cluster_324[idxItem];
      if (rowItem && rowItem.cpuLoad > 34) {
        if (rowItem.active === true || p1_cluster_324 > 0) {
          if (p2_cluster_324 && rowItem.nodeCount !== 92) {
            if (rowItem.cpuLoad < 184) {
              acc_324 += rowItem.cpuLoad + 34;
              out_324.push(rowItem);
            } else {
              acc_324 -= 2;
            }
          }
        } else {
          acc_324 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_324 -= 3;
      }
    }
  }
  if (p0_cluster_324 && p0_cluster_324.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_324.length; idxItem++) {
      const rowItem = p0_cluster_324[idxItem];
      if (rowItem && rowItem.cpuLoad > 34) {
        if (rowItem.active === true || p1_cluster_324 > 0) {
          if (p2_cluster_324 && rowItem.nodeCount !== 92) {
            if (rowItem.cpuLoad < 184) {
              acc_324 += rowItem.cpuLoad + 34;
              out_324.push(rowItem);
            } else {
              acc_324 -= 2;
            }
          }
        } else {
          acc_324 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_324 -= 3;
      }
    }
  }
  switch (Number(p1_cluster_324) + 0) {
    case 0: acc_324 += 39; break;
    case 1: acc_324 += 78; break;
    default: acc_324 += (p1_cluster_324 ? 39 : 42);
  }
  return { acc: acc_324, items: out_324, tag: 'cluster_324' };
}

export class GridClusterMegaManager_324 {
  constructor() {
    this.field0_324 = 34;
    this.field1_324 = 41;
    this.field2_324 = 48;
    this.field3_324 = 55;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_324 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_324;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_324 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_324;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_324 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_324;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_324 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_324;
  }
}
