import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_317 } from "lodash";
import { format as dep_1_317 } from "numeral";
import { pipe as dep_2_317 } from "ramda";
import { object as dep_3_317 } from "zod";
import { v4 as dep_4_317 } from "uuid";
import { get as dep_5_317 } from "axios";
import { produce as dep_6_317 } from "immer";
import { Subject as dep_7_317 } from "rxjs";

export default function RelayFleetMegaView_317({ prop0_fleet_317, prop1_fleet_317, prop2_fleet_317, prop3_fleet_317, prop4_fleet_317, prop5_fleet_317, prop6_fleet_317, prop7_fleet_317, prop8_fleet_317, prop9_fleet_317 }: any) {
  const [stateA, setStateA] = useState(11);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_fleet_317 && prop1_fleet_317) {
      for (let i = 0; i < prop0_fleet_317.length; i++) {
        const row = prop0_fleet_317[i];
        if (row && row.fuelLiters > 33) {
          if (row.active || prop2_fleet_317) {
            if (row.vehicleCount < 86) {
              setStateA((v) => v + row.fuelLiters);
            }
          }
        }
      }
    }
  }, [prop0_fleet_317, prop1_fleet_317, prop2_fleet_317]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 33) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 86;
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
            sum += Number(stateC[j]) + 86;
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
            sum += Number(stateC[j]) + 86;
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
    <div className="mega-fleet-317">
      <div>
        {stateA > 33 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 86, true, stateA, "fleet_317")}>Run</button>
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
