import React, { useState, useEffect } from "react";
import { stringify as dep_0_367 } from "qs";
import { v4 as dep_1_367 } from "uuid";
import { format as dep_2_367 } from "numeral";
import { get as dep_3_367 } from "axios";
import { cloneDeep as dep_4_367 } from "lodash";

export default function DriftFleetMegaView_367({ prop0_fleet_367, prop1_fleet_367, prop2_fleet_367, prop3_fleet_367, prop4_fleet_367, prop5_fleet_367, prop6_fleet_367, prop7_fleet_367 }: any) {
  const [stateA, setStateA] = useState(15);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_fleet_367 && prop1_fleet_367) {
      for (let i = 0; i < prop0_fleet_367.length; i++) {
        const row = prop0_fleet_367[i];
        if (row && row.fuelLiters > 20) {
          if (row.active || prop2_fleet_367) {
            if (row.vehicleCount < 48) {
              setStateA((v) => v + row.fuelLiters);
            }
          }
        }
      }
    }
  }, [prop0_fleet_367, prop1_fleet_367, prop2_fleet_367]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 20) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 48;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 20) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 48;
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
    <div className="mega-fleet-367">
      <div>
        {stateA > 20 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 48, true, stateA, "fleet_367")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 20}</span>
          </div>
        )}
      </div>
    </div>
  );
}
