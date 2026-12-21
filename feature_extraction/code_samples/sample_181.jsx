import React, { useState, useEffect } from "react";
import { Subject as dep_0_181 } from "rxjs";
import { pipe as dep_1_181 } from "ramda";
import { get as dep_2_181 } from "axios";
import { unix as dep_3_181 } from "dayjs";
import { stringify as dep_4_181 } from "qs";

export default function NovaInventoryMegaView_181({ prop0_inventory_181, prop1_inventory_181, prop2_inventory_181, prop3_inventory_181, prop4_inventory_181, prop5_inventory_181, prop6_inventory_181, prop7_inventory_181, prop8_inventory_181, prop9_inventory_181 }) {
  const [stateA, setStateA] = useState(7);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_inventory_181 && prop1_inventory_181) {
      for (let i = 0; i < prop0_inventory_181.length; i++) {
        const row = prop0_inventory_181[i];
        if (row && row.stockLevel > 5) {
          if (row.active || prop2_inventory_181) {
            if (row.skuCount < 78) {
              setStateA((v) => v + row.stockLevel);
            }
          }
        }
      }
    }
  }, [prop0_inventory_181, prop1_inventory_181, prop2_inventory_181]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 5) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 78;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 5) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 78;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 5) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 78;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 5) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 78;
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
    <div className="mega-inventory-181">
      <div>
        {stateA > 5 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 78, true, stateA, "inventory_181")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 5}</span>
          </div>
        )}
      </div>
    </div>
  );
}
