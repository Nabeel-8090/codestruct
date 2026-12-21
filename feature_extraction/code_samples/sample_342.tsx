import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_342 } from "lodash";
import { v4 as dep_1_342 } from "uuid";

export default function AnchorFleetMegaView_342({ prop0_fleet_342, prop1_fleet_342, prop2_fleet_342 }: any) {
  const [stateA, setStateA] = useState(13);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_fleet_342 && prop1_fleet_342) {
      for (let i = 0; i < prop0_fleet_342.length; i++) {
        const row = prop0_fleet_342[i];
        if (row && row.fuelLiters > 16) {
          if (row.active || prop2_fleet_342) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_fleet_342, prop1_fleet_342, prop2_fleet_342]);

  const handleBulkRun = (mode: any, limit: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 89;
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
    <div className="mega-fleet-342">
      <div>
        {stateA > 16 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 89, true, stateA, "fleet_342")}>Run</button>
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

function messyPatch_0_342(val: any) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_342(val: any) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_342(val: any) {
  return val ? Number(val) + 3 : 0;
}
