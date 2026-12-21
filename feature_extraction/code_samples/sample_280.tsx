import React, { useState, useEffect } from "react";
import { unix as dep_0_280 } from "dayjs";
import { object as dep_1_280 } from "zod";
import { v4 as dep_2_280 } from "uuid";
import { stringify as dep_3_280 } from "qs";
import { get as dep_4_280 } from "axios";
import { produce as dep_5_280 } from "immer";
import { cloneDeep as dep_6_280 } from "lodash";

export default function OrbitTelemetryMegaView_280({ prop0_telemetry_280, prop1_telemetry_280, prop2_telemetry_280, prop3_telemetry_280, prop4_telemetry_280, prop5_telemetry_280, prop6_telemetry_280, prop7_telemetry_280 }: any) {
  const [stateA, setStateA] = useState(8);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_telemetry_280 && prop1_telemetry_280) {
      for (let i = 0; i < prop0_telemetry_280.length; i++) {
        const row = prop0_telemetry_280[i];
        if (row && row.latencyMs > 17) {
          if (row.active || prop2_telemetry_280) {
            if (row.signalCount < 61) {
              setStateA((v) => v + row.latencyMs);
            }
          }
        }
      }
    }
  }, [prop0_telemetry_280, prop1_telemetry_280, prop2_telemetry_280]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 61;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 61;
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
    <div className="mega-telemetry-280">
      <div>
        {stateA > 17 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 61, true, stateA, "telemetry_280")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 17}</span>
          </div>
        )}
      </div>
    </div>
  );
}
