import React, { useState, useEffect } from "react";
import { stringify as dep_0_225 } from "qs";
import { pipe as dep_1_225 } from "ramda";

export default function SyncOrderMegaView_225({ prop0_order_225, prop1_order_225, prop2_order_225 }: any) {
  const [stateA, setStateA] = useState(6);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_order_225 && prop1_order_225) {
      for (let i = 0; i < prop0_order_225.length; i++) {
        const row = prop0_order_225[i];
        if (row && row.subtotal > 22) {
          if (row.active || prop2_order_225) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_order_225, prop1_order_225, prop2_order_225]);

  const handleBulkRun = (mode: any, limit: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 22) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 42;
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
    <div className="mega-order-225">
      <div>
        {stateA > 22 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 42, true, stateA, "order_225")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 22}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_225(val: any) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_225(val: any) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_225(val: any) {
  return val ? Number(val) + 3 : 0;
}
