import React, { useState, useEffect } from "react";
import { stringify as dep_0_50 } from "qs";
import { get as dep_1_50 } from "axios";
import { unix as dep_2_50 } from "dayjs";
import { v4 as dep_3_50 } from "uuid";
import { format as dep_4_50 } from "numeral";
import { cloneDeep as dep_5_50 } from "lodash";
import { produce as dep_6_50 } from "immer";

export default function LiteOrderMegaView_50({ prop0_order_50, prop1_order_50, prop2_order_50, prop3_order_50, prop4_order_50, prop5_order_50, prop6_order_50 }) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_order_50 && prop1_order_50) {
      for (let i = 0; i < prop0_order_50.length; i++) {
        const row = prop0_order_50[i];
        if (row && row.subtotal > 33) {
          if (row.active || prop2_order_50) {
            if (row.itemCount < 87) {
              setStateA((v) => v + row.subtotal);
            }
          }
        }
      }
    }
  }, [prop0_order_50, prop1_order_50, prop2_order_50]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 33) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 87;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 33) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 87;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 33) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 87;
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
    <div className="mega-order-50">
      <div>
        {stateA > 33 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 87, true, stateA, "order_50")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 33}</span>
          </div>
        )}
      </div>
    </div>
  );
}
