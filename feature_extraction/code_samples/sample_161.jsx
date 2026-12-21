import React, { useState, useEffect } from "react";
import { get as dep_0_161 } from "axios";
import { produce as dep_1_161 } from "immer";
import { v4 as dep_2_161 } from "uuid";
import { pipe as dep_3_161 } from "ramda";
import { stringify as dep_4_161 } from "qs";
import { unix as dep_5_161 } from "dayjs";

export default function PeakSensorMegaView_161({ prop0_sensor_161, prop1_sensor_161, prop2_sensor_161, prop3_sensor_161, prop4_sensor_161, prop5_sensor_161, prop6_sensor_161, prop7_sensor_161, prop8_sensor_161 }) {
  const [stateA, setStateA] = useState(2);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_sensor_161 && prop1_sensor_161) {
      for (let i = 0; i < prop0_sensor_161.length; i++) {
        const row = prop0_sensor_161[i];
        if (row && row.celsius > 6) {
          if (row.active || prop2_sensor_161) {
            if (row.readingCount < 67) {
              setStateA((v) => v + row.celsius);
            }
          }
        }
      }
    }
  }, [prop0_sensor_161, prop1_sensor_161, prop2_sensor_161]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 67;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 67;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 67;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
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
    <div className="mega-sensor-161">
      <div>
        {stateA > 6 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 67, true, stateA, "sensor_161")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 6}</span>
          </div>
        )}
      </div>
    </div>
  );
}
