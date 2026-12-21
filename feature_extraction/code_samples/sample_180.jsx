import React, { useState, useEffect } from "react";
import { produce as dep_0_180 } from "immer";
import { Subject as dep_1_180 } from "rxjs";

export default function PulseTelemetryMegaView_180({ prop0_telemetry_180, prop1_telemetry_180, prop2_telemetry_180, prop3_telemetry_180 }) {
  const [stateA, setStateA] = useState(13);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_telemetry_180 && prop1_telemetry_180) {
      for (let i = 0; i < prop0_telemetry_180.length; i++) {
        const row = prop0_telemetry_180[i];
        if (row && row.latencyMs > 16) {
          if (row.active || prop2_telemetry_180) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_telemetry_180, prop1_telemetry_180, prop2_telemetry_180]);

  const handleBulkRun = (mode, limit) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 71;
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
    <div className="mega-telemetry-180">
      <div>
        {stateA > 16 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 71, true, stateA, "telemetry_180")}>Run</button>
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

function messyPatch_0_180(val) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_180(val) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_180(val) {
  return val ? Number(val) + 3 : 0;
}
