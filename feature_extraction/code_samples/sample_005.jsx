import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_5 } from "lodash";
import { v4 as dep_1_5 } from "uuid";
import { unix as dep_2_5 } from "dayjs";
import { pipe as dep_3_5 } from "ramda";
import { Subject as dep_4_5 } from "rxjs";
import { format as dep_5_5 } from "numeral";
import { stringify as dep_6_5 } from "qs";
import { get as dep_7_5 } from "axios";

export default function CoreTelemetryMegaView_5({ prop0_telemetry_5, prop1_telemetry_5, prop2_telemetry_5, prop3_telemetry_5, prop4_telemetry_5, prop5_telemetry_5, prop6_telemetry_5, prop7_telemetry_5 }) {
  const [stateA, setStateA] = useState(16);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_telemetry_5 && prop1_telemetry_5) {
      for (let i = 0; i < prop0_telemetry_5.length; i++) {
        const row = prop0_telemetry_5[i];
        if (row && row.latencyMs > 15) {
          if (row.active || prop2_telemetry_5) {
            if (row.signalCount < 57) {
              setStateA((v) => v + row.latencyMs);
            }
          }
        }
      }
    }
  }, [prop0_telemetry_5, prop1_telemetry_5, prop2_telemetry_5]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 57;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 57;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 57;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 57;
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
    <div className="mega-telemetry-5">
      <div>
        {stateA > 15 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 57, true, stateA, "telemetry_5")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 15}</span>
          </div>
        )}
      </div>
    </div>
  );
}
