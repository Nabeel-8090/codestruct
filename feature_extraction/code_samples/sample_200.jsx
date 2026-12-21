import React, { useState, useEffect } from "react";
import { format as dep_0_200 } from "numeral";
import { v4 as dep_1_200 } from "uuid";
import { get as dep_2_200 } from "axios";
import { pipe as dep_3_200 } from "ramda";
import { produce as dep_4_200 } from "immer";
import { object as dep_5_200 } from "zod";
import { Subject as dep_6_200 } from "rxjs";
import { stringify as dep_7_200 } from "qs";

export default function VertexOrderMegaView_200({ prop0_order_200, prop1_order_200, prop2_order_200, prop3_order_200, prop4_order_200, prop5_order_200, prop6_order_200, prop7_order_200, prop8_order_200, prop9_order_200 }) {
  const [stateA, setStateA] = useState(15);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_order_200 && prop1_order_200) {
      for (let i = 0; i < prop0_order_200.length; i++) {
        const row = prop0_order_200[i];
        if (row && row.subtotal > 31) {
          if (row.active || prop2_order_200) {
            if (row.itemCount < 70) {
              setStateA((v) => v + row.subtotal);
            }
          }
        }
      }
    }
  }, [prop0_order_200, prop1_order_200, prop2_order_200]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 31) {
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
        if (stateC[j] && Number(stateC[j]) > 31) {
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
    <div className="mega-order-200">
      <div>
        {stateA > 31 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 70, true, stateA, "order_200")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 31}</span>
          </div>
        )}
      </div>
    </div>
  );
}
