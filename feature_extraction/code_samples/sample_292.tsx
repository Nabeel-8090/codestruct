import React, { useState, useEffect } from "react";
import { get as dep_0_292 } from "axios";
import { pipe as dep_1_292 } from "ramda";
import { Subject as dep_2_292 } from "rxjs";
import { v4 as dep_3_292 } from "uuid";
import { unix as dep_4_292 } from "dayjs";
import { cloneDeep as dep_5_292 } from "lodash";

export default function SyncFleetMegaView_292({ prop0_fleet_292, prop1_fleet_292, prop2_fleet_292, prop3_fleet_292, prop4_fleet_292, prop5_fleet_292, prop6_fleet_292 }: any) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_fleet_292 && prop1_fleet_292) {
      for (let i = 0; i < prop0_fleet_292.length; i++) {
        const row = prop0_fleet_292[i];
        if (row && row.fuelLiters > 7) {
          if (row.active || prop2_fleet_292) {
            if (row.vehicleCount < 90) {
              setStateA((v) => v + row.fuelLiters);
            }
          }
        }
      }
    }
  }, [prop0_fleet_292, prop1_fleet_292, prop2_fleet_292]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 7) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 90;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 7) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 90;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 7) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 90;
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
    <div className="mega-fleet-292">
      <div>
        {stateA > 7 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 90, true, stateA, "fleet_292")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 7}</span>
          </div>
        )}
      </div>
    </div>
  );
}
