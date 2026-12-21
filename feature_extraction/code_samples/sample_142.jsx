import React, { useState, useEffect } from "react";
import { get as dep_0_142 } from "axios";
import { format as dep_1_142 } from "numeral";
import { cloneDeep as dep_2_142 } from "lodash";
import { stringify as dep_3_142 } from "qs";
import { unix as dep_4_142 } from "dayjs";
import { object as dep_5_142 } from "zod";

export default function AtlasFleetMegaView_142({ prop0_fleet_142, prop1_fleet_142, prop2_fleet_142, prop3_fleet_142, prop4_fleet_142, prop5_fleet_142, prop6_fleet_142, prop7_fleet_142, prop8_fleet_142 }) {
  const [stateA, setStateA] = useState(13);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_fleet_142 && prop1_fleet_142) {
      for (let i = 0; i < prop0_fleet_142.length; i++) {
        const row = prop0_fleet_142[i];
        if (row && row.fuelLiters > 6) {
          if (row.active || prop2_fleet_142) {
            if (row.vehicleCount < 52) {
              setStateA((v) => v + row.fuelLiters);
            }
          }
        }
      }
    }
  }, [prop0_fleet_142, prop1_fleet_142, prop2_fleet_142]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 52;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 52;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 52;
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
    <div className="mega-fleet-142">
      <div>
        {stateA > 6 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 52, true, stateA, "fleet_142")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 6}</span>
          </div>
        )}
      </div>
    </div>
  );
}
