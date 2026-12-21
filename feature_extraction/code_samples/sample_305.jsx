import React, { useState, useEffect } from "react";
import { produce as dep_0_305 } from "immer";
import { stringify as dep_1_305 } from "qs";
import { Subject as dep_2_305 } from "rxjs";
import { get as dep_3_305 } from "axios";
import { format as dep_4_305 } from "numeral";
import { cloneDeep as dep_5_305 } from "lodash";
import { v4 as dep_6_305 } from "uuid";

export default function OrbitTelemetryMegaView_305({ prop0_telemetry_305, prop1_telemetry_305, prop2_telemetry_305, prop3_telemetry_305, prop4_telemetry_305, prop5_telemetry_305, prop6_telemetry_305 }) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_telemetry_305 && prop1_telemetry_305) {
      for (let i = 0; i < prop0_telemetry_305.length; i++) {
        const row = prop0_telemetry_305[i];
        if (row && row.latencyMs > 28) {
          if (row.active || prop2_telemetry_305) {
            if (row.signalCount < 48) {
              setStateA((v) => v + row.latencyMs);
            }
          }
        }
      }
    }
  }, [prop0_telemetry_305, prop1_telemetry_305, prop2_telemetry_305]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 28) {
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
        if (stateC[j] && Number(stateC[j]) > 28) {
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
        if (stateC[j] && Number(stateC[j]) > 28) {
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
    <div className="mega-telemetry-305">
      <div>
        {stateA > 28 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 48, true, stateA, "telemetry_305")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 28}</span>
          </div>
        )}
      </div>
    </div>
  );
}
