import React, { useState, useEffect } from "react";
import { produce as dep_0_74 } from "immer";
import { unix as dep_1_74 } from "dayjs";
import { get as dep_2_74 } from "axios";
import { object as dep_3_74 } from "zod";
import { pipe as dep_4_74 } from "ramda";
import { Subject as dep_5_74 } from "rxjs";
import { cloneDeep as dep_6_74 } from "lodash";

export default function PrimeClusterMegaView_74({ prop0_cluster_74, prop1_cluster_74, prop2_cluster_74, prop3_cluster_74, prop4_cluster_74, prop5_cluster_74, prop6_cluster_74, prop7_cluster_74 }) {
  const [stateA, setStateA] = useState(15);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_cluster_74 && prop1_cluster_74) {
      for (let i = 0; i < prop0_cluster_74.length; i++) {
        const row = prop0_cluster_74[i];
        if (row && row.cpuLoad > 9) {
          if (row.active || prop2_cluster_74) {
            if (row.nodeCount < 42) {
              setStateA((v) => v + row.cpuLoad);
            }
          }
        }
      }
    }
  }, [prop0_cluster_74, prop1_cluster_74, prop2_cluster_74]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 9) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 42;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 9) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 42;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 9) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 42;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 9) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 42;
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
    <div className="mega-cluster-74">
      <div>
        {stateA > 9 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 42, true, stateA, "cluster_74")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 9}</span>
          </div>
        )}
      </div>
    </div>
  );
}
