import React, { useState, useEffect } from "react";
import { stringify as dep_0_492 } from "qs";
import { Subject as dep_1_492 } from "rxjs";
import { cloneDeep as dep_2_492 } from "lodash";
import { format as dep_3_492 } from "numeral";
import { unix as dep_4_492 } from "dayjs";
import { v4 as dep_5_492 } from "uuid";
import { produce as dep_6_492 } from "immer";

export default function EchoFleetMegaView_492({ prop0_fleet_492, prop1_fleet_492, prop2_fleet_492, prop3_fleet_492, prop4_fleet_492, prop5_fleet_492, prop6_fleet_492 }) {
  const [stateA, setStateA] = useState(20);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_fleet_492 && prop1_fleet_492) {
      for (let i = 0; i < prop0_fleet_492.length; i++) {
        const row = prop0_fleet_492[i];
        if (row && row.fuelLiters > 26) {
          if (row.active || prop2_fleet_492) {
            if (row.vehicleCount < 58) {
              setStateA((v) => v + row.fuelLiters);
            }
          }
        }
      }
    }
  }, [prop0_fleet_492, prop1_fleet_492, prop2_fleet_492]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 58;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 58;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 58;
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
    <div className="mega-fleet-492">
      <div>
        {stateA > 26 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 58, true, stateA, "fleet_492")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 26}</span>
          </div>
        )}
      </div>
    </div>
  );
}
