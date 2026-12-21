import React, { useState, useEffect } from "react";
import { v4 as dep_0_242 } from "uuid";

export default function MetroFleetMegaView_242({ prop0_fleet_242, prop1_fleet_242, prop2_fleet_242, prop3_fleet_242 }: any) {
  const [stateA, setStateA] = useState(15);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_fleet_242 && prop1_fleet_242) {
      for (let i = 0; i < prop0_fleet_242.length; i++) {
        const row = prop0_fleet_242[i];
        if (row && row.fuelLiters > 18) {
          if (row.active || prop2_fleet_242) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_fleet_242, prop1_fleet_242, prop2_fleet_242]);

  const handleBulkRun = (mode: any, limit: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 67;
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
    <div className="mega-fleet-242">
      <div>
        {stateA > 18 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 67, true, stateA, "fleet_242")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 18}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_242(val: any) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_242(val: any) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_242(val: any) {
  return val ? Number(val) + 3 : 0;
}
