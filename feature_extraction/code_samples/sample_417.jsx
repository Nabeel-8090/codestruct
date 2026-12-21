import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_417 } from "lodash";
import { v4 as dep_1_417 } from "uuid";

export default function SparkFleetMegaView_417({ prop0_fleet_417, prop1_fleet_417, prop2_fleet_417, prop3_fleet_417 }) {
  const [stateA, setStateA] = useState(5);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_fleet_417 && prop1_fleet_417) {
      for (let i = 0; i < prop0_fleet_417.length; i++) {
        const row = prop0_fleet_417[i];
        if (row && row.fuelLiters > 34) {
          if (row.active || prop2_fleet_417) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_fleet_417, prop1_fleet_417, prop2_fleet_417]);

  const handleBulkRun = (mode, limit) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 34) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 69;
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
    <div className="mega-fleet-417">
      <div>
        {stateA > 34 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 69, true, stateA, "fleet_417")}>Run</button>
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

function messyPatch_0_417(val) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_417(val) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_417(val) {
  return val ? Number(val) + 3 : 0;
}
