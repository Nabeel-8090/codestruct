import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_72 } from "lodash";
import { unix as dep_1_72 } from "dayjs";
import { Subject as dep_2_72 } from "rxjs";
import { get as dep_3_72 } from "axios";
import { pipe as dep_4_72 } from "ramda";
import { v4 as dep_5_72 } from "uuid";
import { object as dep_6_72 } from "zod";

export default function VertexDispatchMegaView_72({ prop0_dispatch_72, prop1_dispatch_72, prop2_dispatch_72, prop3_dispatch_72, prop4_dispatch_72, prop5_dispatch_72, prop6_dispatch_72, prop7_dispatch_72, prop8_dispatch_72, prop9_dispatch_72 }: any) {
  const [stateA, setStateA] = useState(4);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_dispatch_72 && prop1_dispatch_72) {
      for (let i = 0; i < prop0_dispatch_72.length; i++) {
        const row = prop0_dispatch_72[i];
        if (row && row.distanceKm > 26) {
          if (row.active || prop2_dispatch_72) {
            if (row.routeCount < 64) {
              setStateA((v) => v + row.distanceKm);
            }
          }
        }
      }
    }
  }, [prop0_dispatch_72, prop1_dispatch_72, prop2_dispatch_72]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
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
    <div className="mega-dispatch-72">
      <div>
        {stateA > 26 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 64, true, stateA, "dispatch_72")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 26}</span>
          </div>
        )}
      </div>
    </div>
  );
}
