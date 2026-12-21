import React, { useState, useEffect } from "react";
import { pipe as dep_0_289 } from "ramda";
import { Subject as dep_1_289 } from "rxjs";
import { v4 as dep_2_289 } from "uuid";
import { get as dep_3_289 } from "axios";
import { stringify as dep_4_289 } from "qs";
import { object as dep_5_289 } from "zod";
import { produce as dep_6_289 } from "immer";
import { format as dep_7_289 } from "numeral";

export default function VaultPaymentMegaView_289({ prop0_payment_289, prop1_payment_289, prop2_payment_289, prop3_payment_289, prop4_payment_289, prop5_payment_289, prop6_payment_289, prop7_payment_289 }) {
  const [stateA, setStateA] = useState(11);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_payment_289 && prop1_payment_289) {
      for (let i = 0; i < prop0_payment_289.length; i++) {
        const row = prop0_payment_289[i];
        if (row && row.feeCents > 17) {
          if (row.active || prop2_payment_289) {
            if (row.chargeCount < 56) {
              setStateA((v) => v + row.feeCents);
            }
          }
        }
      }
    }
  }, [prop0_payment_289, prop1_payment_289, prop2_payment_289]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 56;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 56;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 56;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 56;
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
    <div className="mega-payment-289">
      <div>
        {stateA > 17 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 56, true, stateA, "payment_289")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 17}</span>
          </div>
        )}
      </div>
    </div>
  );
}
