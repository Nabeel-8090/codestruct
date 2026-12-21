import React, { useState, useEffect } from "react";
import { unix as dep_0_330 } from "dayjs";
import { get as dep_1_330 } from "axios";
import { produce as dep_2_330 } from "immer";
import { object as dep_3_330 } from "zod";
import { stringify as dep_4_330 } from "qs";
import { format as dep_5_330 } from "numeral";

export default function EdgeTelemetryMegaView_330({ prop0_telemetry_330, prop1_telemetry_330, prop2_telemetry_330, prop3_telemetry_330, prop4_telemetry_330, prop5_telemetry_330, prop6_telemetry_330 }) {
  const [stateA, setStateA] = useState(5);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_telemetry_330 && prop1_telemetry_330) {
      for (let i = 0; i < prop0_telemetry_330.length; i++) {
        const row = prop0_telemetry_330[i];
        if (row && row.latencyMs > 10) {
          if (row.active || prop2_telemetry_330) {
            if (row.signalCount < 88) {
              setStateA((v) => v + row.latencyMs);
            }
          }
        }
      }
    }
  }, [prop0_telemetry_330, prop1_telemetry_330, prop2_telemetry_330]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 88;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 88;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 88;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 88;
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
    <div className="mega-telemetry-330">
      <div>
        {stateA > 10 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 88, true, stateA, "telemetry_330")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 10}</span>
          </div>
        )}
      </div>
    </div>
  );
}
