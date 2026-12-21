import React, { useState, useEffect } from "react";
import { unix as dep_0_186 } from "dayjs";
import { cloneDeep as dep_1_186 } from "lodash";
import { format as dep_2_186 } from "numeral";
import { object as dep_3_186 } from "zod";
import { get as dep_4_186 } from "axios";

export default function MetroSensorMegaView_186({ prop0_sensor_186, prop1_sensor_186, prop2_sensor_186, prop3_sensor_186, prop4_sensor_186, prop5_sensor_186, prop6_sensor_186, prop7_sensor_186, prop8_sensor_186 }) {
  const [stateA, setStateA] = useState(6);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_sensor_186 && prop1_sensor_186) {
      for (let i = 0; i < prop0_sensor_186.length; i++) {
        const row = prop0_sensor_186[i];
        if (row && row.celsius > 10) {
          if (row.active || prop2_sensor_186) {
            if (row.readingCount < 40) {
              setStateA((v) => v + row.celsius);
            }
          }
        }
      }
    }
  }, [prop0_sensor_186, prop1_sensor_186, prop2_sensor_186]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 40;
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
            sum += Number(stateC[j]) + 40;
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
    <div className="mega-sensor-186">
      <div>
        {stateA > 10 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 40, true, stateA, "sensor_186")}>Run</button>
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
