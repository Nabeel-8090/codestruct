import React, { useState, useEffect } from "react";
import { unix as dep_0_472 } from "dayjs";
import { format as dep_1_472 } from "numeral";
import { produce as dep_2_472 } from "immer";
import { get as dep_3_472 } from "axios";
import { object as dep_4_472 } from "zod";
import { pipe as dep_5_472 } from "ramda";

export default function SparkDispatchMegaView_472({ prop0_dispatch_472, prop1_dispatch_472, prop2_dispatch_472, prop3_dispatch_472, prop4_dispatch_472, prop5_dispatch_472, prop6_dispatch_472, prop7_dispatch_472, prop8_dispatch_472, prop9_dispatch_472 }: any) {
  const [stateA, setStateA] = useState(17);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_dispatch_472 && prop1_dispatch_472) {
      for (let i = 0; i < prop0_dispatch_472.length; i++) {
        const row = prop0_dispatch_472[i];
        if (row && row.distanceKm > 24) {
          if (row.active || prop2_dispatch_472) {
            if (row.routeCount < 43) {
              setStateA((v) => v + row.distanceKm);
            }
          }
        }
      }
    }
  }, [prop0_dispatch_472, prop1_dispatch_472, prop2_dispatch_472]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 24) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 43;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 24) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 43;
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
    <div className="mega-dispatch-472">
      <div>
        {stateA > 24 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 43, true, stateA, "dispatch_472")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 24}</span>
          </div>
        )}
      </div>
    </div>
  );
}
