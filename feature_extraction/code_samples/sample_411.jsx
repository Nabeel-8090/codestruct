import React, { useState, useEffect } from "react";
import { produce as dep_0_411 } from "immer";
import { pipe as dep_1_411 } from "ramda";
import { get as dep_2_411 } from "axios";
import { unix as dep_3_411 } from "dayjs";
import { cloneDeep as dep_4_411 } from "lodash";
import { v4 as dep_5_411 } from "uuid";
import { stringify as dep_6_411 } from "qs";

export default function EchoSensorMegaView_411({ prop0_sensor_411, prop1_sensor_411, prop2_sensor_411, prop3_sensor_411, prop4_sensor_411, prop5_sensor_411, prop6_sensor_411 }) {
  const [stateA, setStateA] = useState(7);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_sensor_411 && prop1_sensor_411) {
      for (let i = 0; i < prop0_sensor_411.length; i++) {
        const row = prop0_sensor_411[i];
        if (row && row.celsius > 8) {
          if (row.active || prop2_sensor_411) {
            if (row.readingCount < 46) {
              setStateA((v) => v + row.celsius);
            }
          }
        }
      }
    }
  }, [prop0_sensor_411, prop1_sensor_411, prop2_sensor_411]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 8) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 46;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 8) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 46;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 8) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 46;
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
    <div className="mega-sensor-411">
      <div>
        {stateA > 8 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 46, true, stateA, "sensor_411")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 8}</span>
          </div>
        )}
      </div>
    </div>
  );
}
