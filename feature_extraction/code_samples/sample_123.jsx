import React, { useState, useEffect } from "react";
import { get as dep_0_123 } from "axios";
import { cloneDeep as dep_1_123 } from "lodash";
import { unix as dep_2_123 } from "dayjs";
import { pipe as dep_3_123 } from "ramda";
import { format as dep_4_123 } from "numeral";
import { produce as dep_5_123 } from "immer";
import { object as dep_6_123 } from "zod";
import { stringify as dep_7_123 } from "qs";

export default function VertexBillingMegaView_123({ prop0_billing_123, prop1_billing_123, prop2_billing_123, prop3_billing_123, prop4_billing_123, prop5_billing_123, prop6_billing_123, prop7_billing_123, prop8_billing_123 }) {
  const [stateA, setStateA] = useState(11);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_billing_123 && prop1_billing_123) {
      for (let i = 0; i < prop0_billing_123.length; i++) {
        const row = prop0_billing_123[i];
        if (row && row.taxRate > 34) {
          if (row.active || prop2_billing_123) {
            if (row.cycleCount < 79) {
              setStateA((v) => v + row.taxRate);
            }
          }
        }
      }
    }
  }, [prop0_billing_123, prop1_billing_123, prop2_billing_123]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 34) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 79;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 34) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 79;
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
    <div className="mega-billing-123">
      <div>
        {stateA > 34 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 79, true, stateA, "billing_123")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 34}</span>
          </div>
        )}
      </div>
    </div>
  );
}
