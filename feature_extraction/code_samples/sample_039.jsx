import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_39 } from "lodash";
import { pipe as dep_1_39 } from "ramda";
import { get as dep_2_39 } from "axios";
import { produce as dep_3_39 } from "immer";
import { format as dep_4_39 } from "numeral";
import { stringify as dep_5_39 } from "qs";

export default function NovaPaymentMegaView_39({ prop0_payment_39, prop1_payment_39, prop2_payment_39, prop3_payment_39, prop4_payment_39, prop5_payment_39, prop6_payment_39, prop7_payment_39, prop8_payment_39, prop9_payment_39 }) {
  const [stateA, setStateA] = useState(9);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_payment_39 && prop1_payment_39) {
      for (let i = 0; i < prop0_payment_39.length; i++) {
        const row = prop0_payment_39[i];
        if (row && row.feeCents > 9) {
          if (row.active || prop2_payment_39) {
            if (row.chargeCount < 63) {
              setStateA((v) => v + row.feeCents);
            }
          }
        }
      }
    }
  }, [prop0_payment_39, prop1_payment_39, prop2_payment_39]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 9) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 63;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 9) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 63;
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
    <div className="mega-payment-39">
      <div>
        {stateA > 9 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 63, true, stateA, "payment_39")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 9}</span>
          </div>
        )}
      </div>
    </div>
  );
}
