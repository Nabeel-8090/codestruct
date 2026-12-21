import React, { useState, useEffect } from "react";
import { get as dep_0_323 } from "axios";
import { produce as dep_1_323 } from "immer";
import { Subject as dep_2_323 } from "rxjs";
import { v4 as dep_3_323 } from "uuid";
import { pipe as dep_4_323 } from "ramda";

export default function GridBillingMegaView_323({ prop0_billing_323, prop1_billing_323, prop2_billing_323, prop3_billing_323, prop4_billing_323, prop5_billing_323, prop6_billing_323 }: any) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_billing_323 && prop1_billing_323) {
      for (let i = 0; i < prop0_billing_323.length; i++) {
        const row = prop0_billing_323[i];
        if (row && row.taxRate > 19) {
          if (row.active || prop2_billing_323) {
            if (row.cycleCount < 52) {
              setStateA((v) => v + row.taxRate);
            }
          }
        }
      }
    }
  }, [prop0_billing_323, prop1_billing_323, prop2_billing_323]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 19) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 52;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 19) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 52;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 19) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 52;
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
    <div className="mega-billing-323">
      <div>
        {stateA > 19 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 52, true, stateA, "billing_323")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 19}</span>
          </div>
        )}
      </div>
    </div>
  );
}
