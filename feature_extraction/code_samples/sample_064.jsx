import React, { useState, useEffect } from "react";
import { unix as dep_0_64 } from "dayjs";

export default function NovaPaymentMegaView_64({ prop0_payment_64, prop1_payment_64, prop2_payment_64, prop3_payment_64 }) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_payment_64 && prop1_payment_64) {
      for (let i = 0; i < prop0_payment_64.length; i++) {
        const row = prop0_payment_64[i];
        if (row && row.feeCents > 29) {
          if (row.active || prop2_payment_64) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_payment_64, prop1_payment_64, prop2_payment_64]);

  const handleBulkRun = (mode, limit) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 29) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 80;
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
    <div className="mega-payment-64">
      <div>
        {stateA > 29 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 80, true, stateA, "payment_64")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 29}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_64(val) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_64(val) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_64(val) {
  return val ? Number(val) + 3 : 0;
}
