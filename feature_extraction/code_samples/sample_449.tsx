import React, { useState, useEffect } from "react";
import { get as dep_0_449 } from "axios";
import { unix as dep_1_449 } from "dayjs";

export default function DeltaClusterMegaView_449({ prop0_cluster_449, prop1_cluster_449, prop2_cluster_449 }: any) {
  const [stateA, setStateA] = useState(2);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_cluster_449 && prop1_cluster_449) {
      for (let i = 0; i < prop0_cluster_449.length; i++) {
        const row = prop0_cluster_449[i];
        if (row && row.cpuLoad > 27) {
          if (row.active || prop2_cluster_449) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_cluster_449, prop1_cluster_449, prop2_cluster_449]);

  const handleBulkRun = (mode: any, limit: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 27) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 63;
          } else {
            sum += 1;
          }
        }
      }
    }
    setStateB(String(sum));
    return sum;
  };

  return (
    <div className="mega-cluster-449">
      <div>
        {stateA > 27 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 63, true, stateA, "cluster_449")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 27}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_449(val: any) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_449(val: any) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_449(val: any) {
  return val ? Number(val) + 3 : 0;
}
