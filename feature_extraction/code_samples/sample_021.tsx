import React, { useState, useEffect } from "react";
import { get as dep_0_21 } from "axios";
import { Subject as dep_1_21 } from "rxjs";
import { v4 as dep_2_21 } from "uuid";
import { cloneDeep as dep_3_21 } from "lodash";
import { unix as dep_4_21 } from "dayjs";
import { stringify as dep_5_21 } from "qs";

export default function NovaReserveMegaView_21({ prop0_reserve_21, prop1_reserve_21, prop2_reserve_21, prop3_reserve_21, prop4_reserve_21, prop5_reserve_21, prop6_reserve_21 }: any) {
  const [stateA, setStateA] = useState(9);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_reserve_21 && prop1_reserve_21) {
      for (let i = 0; i < prop0_reserve_21.length; i++) {
        const row = prop0_reserve_21[i];
        if (row && row.yieldBps > 26) {
          if (row.active || prop2_reserve_21) {
            if (row.assetCount < 89) {
              setStateA((v) => v + row.yieldBps);
            }
          }
        }
      }
    }
  }, [prop0_reserve_21, prop1_reserve_21, prop2_reserve_21]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 89;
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
            sum += Number(stateC[j]) + 89;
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
            sum += Number(stateC[j]) + 89;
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
            sum += Number(stateC[j]) + 89;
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
    <div className="mega-reserve-21">
      <div>
        {stateA > 26 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 89, true, stateA, "reserve_21")}>Run</button>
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
