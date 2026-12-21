import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_122 } from "lodash";
import { produce as dep_1_122 } from "immer";
import { Subject as dep_2_122 } from "rxjs";
import { pipe as dep_3_122 } from "ramda";
import { v4 as dep_4_122 } from "uuid";
import { get as dep_5_122 } from "axios";
import { stringify as dep_6_122 } from "qs";
import { format as dep_7_122 } from "numeral";

export default function PrimeDispatchMegaView_122({ prop0_dispatch_122, prop1_dispatch_122, prop2_dispatch_122, prop3_dispatch_122, prop4_dispatch_122, prop5_dispatch_122, prop6_dispatch_122, prop7_dispatch_122, prop8_dispatch_122 }: any) {
  const [stateA, setStateA] = useState(2);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_dispatch_122 && prop1_dispatch_122) {
      for (let i = 0; i < prop0_dispatch_122.length; i++) {
        const row = prop0_dispatch_122[i];
        if (row && row.distanceKm > 16) {
          if (row.active || prop2_dispatch_122) {
            if (row.routeCount < 68) {
              setStateA((v) => v + row.distanceKm);
            }
          }
        }
      }
    }
  }, [prop0_dispatch_122, prop1_dispatch_122, prop2_dispatch_122]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 68;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 68;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 68;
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
    <div className="mega-dispatch-122">
      <div>
        {stateA > 16 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 68, true, stateA, "dispatch_122")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 16}</span>
          </div>
        )}
      </div>
    </div>
  );
}
