import React, { useState, useEffect } from "react";
import { produce as dep_0_198 } from "immer";
import { format as dep_1_198 } from "numeral";
import { pipe as dep_2_198 } from "ramda";
import { object as dep_3_198 } from "zod";
import { cloneDeep as dep_4_198 } from "lodash";
import { v4 as dep_5_198 } from "uuid";
import { stringify as dep_6_198 } from "qs";
import { Subject as dep_7_198 } from "rxjs";

export default function OrbitBillingMegaView_198({ prop0_billing_198, prop1_billing_198, prop2_billing_198, prop3_billing_198, prop4_billing_198, prop5_billing_198, prop6_billing_198, prop7_billing_198, prop8_billing_198, prop9_billing_198 }: any) {
  const [stateA, setStateA] = useState(11);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_billing_198 && prop1_billing_198) {
      for (let i = 0; i < prop0_billing_198.length; i++) {
        const row = prop0_billing_198[i];
        if (row && row.taxRate > 15) {
          if (row.active || prop2_billing_198) {
            if (row.cycleCount < 70) {
              setStateA((v) => v + row.taxRate);
            }
          }
        }
      }
    }
  }, [prop0_billing_198, prop1_billing_198, prop2_billing_198]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 70;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 70;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 70;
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
    <div className="mega-billing-198">
      <div>
        {stateA > 15 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 70, true, stateA, "billing_198")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 15}</span>
          </div>
        )}
      </div>
    </div>
  );
}
