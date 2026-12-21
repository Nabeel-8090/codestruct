import React, { useState, useEffect } from "react";
import { Subject as dep_0_17 } from "rxjs";
import { get as dep_1_17 } from "axios";
import { stringify as dep_2_17 } from "qs";
import { pipe as dep_3_17 } from "ramda";
import { format as dep_4_17 } from "numeral";
import { produce as dep_5_17 } from "immer";

export default function NovaFleetMegaView_17({ prop0_fleet_17, prop1_fleet_17, prop2_fleet_17, prop3_fleet_17, prop4_fleet_17, prop5_fleet_17, prop6_fleet_17, prop7_fleet_17, prop8_fleet_17, prop9_fleet_17 }: any) {
  const [stateA, setStateA] = useState(12);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_fleet_17 && prop1_fleet_17) {
      for (let i = 0; i < prop0_fleet_17.length; i++) {
        const row = prop0_fleet_17[i];
        if (row && row.fuelLiters > 16) {
          if (row.active || prop2_fleet_17) {
            if (row.vehicleCount < 61) {
              setStateA((v) => v + row.fuelLiters);
            }
          }
        }
      }
    }
  }, [prop0_fleet_17, prop1_fleet_17, prop2_fleet_17]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 61;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 61;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 61;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 61;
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
    <div className="mega-fleet-17">
      <div>
        {stateA > 16 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 61, true, stateA, "fleet_17")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 16}</span>
          </div>
        )}
      </div>
    </div>
  );
}
