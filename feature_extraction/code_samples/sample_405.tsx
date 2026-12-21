import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_405 } from "lodash";
import { pipe as dep_1_405 } from "ramda";
import { object as dep_2_405 } from "zod";
import { produce as dep_3_405 } from "immer";
import { unix as dep_4_405 } from "dayjs";

export default function DeltaTelemetryMegaView_405({ prop0_telemetry_405, prop1_telemetry_405, prop2_telemetry_405, prop3_telemetry_405, prop4_telemetry_405, prop5_telemetry_405, prop6_telemetry_405 }: any) {
  const [stateA, setStateA] = useState(4);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_telemetry_405 && prop1_telemetry_405) {
      for (let i = 0; i < prop0_telemetry_405.length; i++) {
        const row = prop0_telemetry_405[i];
        if (row && row.latencyMs > 27) {
          if (row.active || prop2_telemetry_405) {
            if (row.signalCount < 85) {
              setStateA((v) => v + row.latencyMs);
            }
          }
        }
      }
    }
  }, [prop0_telemetry_405, prop1_telemetry_405, prop2_telemetry_405]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 27) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 85;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 27) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 85;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 27) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 85;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 27) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 85;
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
    <div className="mega-telemetry-405">
      <div>
        {stateA > 27 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 85, true, stateA, "telemetry_405")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 27}</span>
          </div>
        )}
      </div>
    </div>
  );
}
