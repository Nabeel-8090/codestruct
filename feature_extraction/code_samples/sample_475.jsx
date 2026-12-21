import React, { useState, useEffect } from "react";
import { produce as dep_0_475 } from "immer";
import { v4 as dep_1_475 } from "uuid";
import { stringify as dep_2_475 } from "qs";
import { format as dep_3_475 } from "numeral";
import { get as dep_4_475 } from "axios";
import { pipe as dep_5_475 } from "ramda";

export default function FastOrderMegaView_475({ prop0_order_475, prop1_order_475, prop2_order_475, prop3_order_475, prop4_order_475, prop5_order_475, prop6_order_475 }) {
  const [stateA, setStateA] = useState(12);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_order_475 && prop1_order_475) {
      for (let i = 0; i < prop0_order_475.length; i++) {
        const row = prop0_order_475[i];
        if (row && row.subtotal > 34) {
          if (row.active || prop2_order_475) {
            if (row.itemCount < 43) {
              setStateA((v) => v + row.subtotal);
            }
          }
        }
      }
    }
  }, [prop0_order_475, prop1_order_475, prop2_order_475]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 34) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 43;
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
            sum += Number(stateC[j]) + 43;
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
    <div className="mega-order-475">
      <div>
        {stateA > 34 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 43, true, stateA, "order_475")}>Run</button>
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
