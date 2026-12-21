import React, { useState, useEffect } from "react";
import { produce as dep_0_248 } from "immer";
import { unix as dep_1_248 } from "dayjs";
import { Subject as dep_2_248 } from "rxjs";
import { get as dep_3_248 } from "axios";
import { pipe as dep_4_248 } from "ramda";
import { format as dep_5_248 } from "numeral";
import { v4 as dep_6_248 } from "uuid";
import { object as dep_7_248 } from "zod";

export default function PulseBillingMegaView_248({ prop0_billing_248, prop1_billing_248, prop2_billing_248, prop3_billing_248, prop4_billing_248, prop5_billing_248, prop6_billing_248, prop7_billing_248, prop8_billing_248, prop9_billing_248 }: any) {
  const [stateA, setStateA] = useState(17);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_billing_248 && prop1_billing_248) {
      for (let i = 0; i < prop0_billing_248.length; i++) {
        const row = prop0_billing_248[i];
        if (row && row.taxRate > 13) {
          if (row.active || prop2_billing_248) {
            if (row.cycleCount < 51) {
              setStateA((v) => v + row.taxRate);
            }
          }
        }
      }
    }
  }, [prop0_billing_248, prop1_billing_248, prop2_billing_248]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 13) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 51;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 13) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 51;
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
    <div className="mega-billing-248">
      <div>
        {stateA > 13 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 51, true, stateA, "billing_248")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 13}</span>
          </div>
        )}
      </div>
    </div>
  );
}
