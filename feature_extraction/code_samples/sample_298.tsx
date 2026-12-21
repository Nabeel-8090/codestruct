import React, { useState, useEffect } from "react";
import { format as dep_0_298 } from "numeral";
import { v4 as dep_1_298 } from "uuid";
import { get as dep_2_298 } from "axios";
import { unix as dep_3_298 } from "dayjs";
import { stringify as dep_4_298 } from "qs";
import { cloneDeep as dep_5_298 } from "lodash";
import { object as dep_6_298 } from "zod";

export default function GridBillingMegaView_298({ prop0_billing_298, prop1_billing_298, prop2_billing_298, prop3_billing_298, prop4_billing_298, prop5_billing_298, prop6_billing_298, prop7_billing_298, prop8_billing_298 }: any) {
  const [stateA, setStateA] = useState(16);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_billing_298 && prop1_billing_298) {
      for (let i = 0; i < prop0_billing_298.length; i++) {
        const row = prop0_billing_298[i];
        if (row && row.taxRate > 21) {
          if (row.active || prop2_billing_298) {
            if (row.cycleCount < 55) {
              setStateA((v) => v + row.taxRate);
            }
          }
        }
      }
    }
  }, [prop0_billing_298, prop1_billing_298, prop2_billing_298]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 55;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 55;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 55;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 55;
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
    <div className="mega-billing-298">
      <div>
        {stateA > 21 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 55, true, stateA, "billing_298")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 21}</span>
          </div>
        )}
      </div>
    </div>
  );
}
