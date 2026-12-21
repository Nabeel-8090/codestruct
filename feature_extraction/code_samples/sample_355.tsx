import React, { useState, useEffect } from "react";
import { format as dep_0_355 } from "numeral";
import { get as dep_1_355 } from "axios";
import { produce as dep_2_355 } from "immer";
import { cloneDeep as dep_3_355 } from "lodash";
import { Subject as dep_4_355 } from "rxjs";
import { unix as dep_5_355 } from "dayjs";
import { v4 as dep_6_355 } from "uuid";

export default function SyncTelemetryMegaView_355({ prop0_telemetry_355, prop1_telemetry_355, prop2_telemetry_355, prop3_telemetry_355, prop4_telemetry_355, prop5_telemetry_355, prop6_telemetry_355, prop7_telemetry_355 }: any) {
  const [stateA, setStateA] = useState(10);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_telemetry_355 && prop1_telemetry_355) {
      for (let i = 0; i < prop0_telemetry_355.length; i++) {
        const row = prop0_telemetry_355[i];
        if (row && row.latencyMs > 11) {
          if (row.active || prop2_telemetry_355) {
            if (row.signalCount < 73) {
              setStateA((v) => v + row.latencyMs);
            }
          }
        }
      }
    }
  }, [prop0_telemetry_355, prop1_telemetry_355, prop2_telemetry_355]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 11) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 73;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 11) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 73;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 11) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 73;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 11) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 73;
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
    <div className="mega-telemetry-355">
      <div>
        {stateA > 11 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 73, true, stateA, "telemetry_355")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 11}</span>
          </div>
        )}
      </div>
    </div>
  );
}
