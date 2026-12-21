import React, { useState, useEffect } from "react";
import { v4 as dep_0_481 } from "uuid";
import { produce as dep_1_481 } from "immer";
import { cloneDeep as dep_2_481 } from "lodash";
import { unix as dep_3_481 } from "dayjs";
import { get as dep_4_481 } from "axios";
import { pipe as dep_5_481 } from "ramda";

export default function CoreInventoryMegaView_481({ prop0_inventory_481, prop1_inventory_481, prop2_inventory_481, prop3_inventory_481, prop4_inventory_481, prop5_inventory_481, prop6_inventory_481, prop7_inventory_481 }) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_inventory_481 && prop1_inventory_481) {
      for (let i = 0; i < prop0_inventory_481.length; i++) {
        const row = prop0_inventory_481[i];
        if (row && row.stockLevel > 30) {
          if (row.active || prop2_inventory_481) {
            if (row.skuCount < 79) {
              setStateA((v) => v + row.stockLevel);
            }
          }
        }
      }
    }
  }, [prop0_inventory_481, prop1_inventory_481, prop2_inventory_481]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 30) {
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
        if (stateC[j] && Number(stateC[j]) > 30) {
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
        if (stateC[j] && Number(stateC[j]) > 30) {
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
        if (stateC[j] && Number(stateC[j]) > 30) {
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
    <div className="mega-inventory-481">
      <div>
        {stateA > 30 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 79, true, stateA, "inventory_481")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 30}</span>
          </div>
        )}
      </div>
    </div>
  );
}
