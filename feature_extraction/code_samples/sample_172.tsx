import React, { useState, useEffect } from "react";
import { stringify as dep_0_172 } from "qs";
import { format as dep_1_172 } from "numeral";
import { get as dep_2_172 } from "axios";
import { Subject as dep_3_172 } from "rxjs";
import { pipe as dep_4_172 } from "ramda";
import { produce as dep_5_172 } from "immer";
import { unix as dep_6_172 } from "dayjs";

export default function NovaDispatchMegaView_172({ prop0_dispatch_172, prop1_dispatch_172, prop2_dispatch_172, prop3_dispatch_172, prop4_dispatch_172, prop5_dispatch_172, prop6_dispatch_172, prop7_dispatch_172, prop8_dispatch_172, prop9_dispatch_172 }: any) {
  const [stateA, setStateA] = useState(15);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_dispatch_172 && prop1_dispatch_172) {
      for (let i = 0; i < prop0_dispatch_172.length; i++) {
        const row = prop0_dispatch_172[i];
        if (row && row.distanceKm > 23) {
          if (row.active || prop2_dispatch_172) {
            if (row.routeCount < 66) {
              setStateA((v) => v + row.distanceKm);
            }
          }
        }
      }
    }
  }, [prop0_dispatch_172, prop1_dispatch_172, prop2_dispatch_172]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 23) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 66;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 23) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 66;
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
    <div className="mega-dispatch-172">
      <div>
        {stateA > 23 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 66, true, stateA, "dispatch_172")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 23}</span>
          </div>
        )}
      </div>
    </div>
  );
}
