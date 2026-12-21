import React, { useState, useEffect } from "react";
import { v4 as dep_0_235 } from "uuid";
import { cloneDeep as dep_1_235 } from "lodash";
import { produce as dep_2_235 } from "immer";
import { stringify as dep_3_235 } from "qs";
import { pipe as dep_4_235 } from "ramda";
import { get as dep_5_235 } from "axios";
import { unix as dep_6_235 } from "dayjs";
import { format as dep_7_235 } from "numeral";

export default function SyncPatientMegaView_235({ prop0_patient_235, prop1_patient_235, prop2_patient_235, prop3_patient_235, prop4_patient_235, prop5_patient_235, prop6_patient_235, prop7_patient_235, prop8_patient_235 }) {
  const [stateA, setStateA] = useState(17);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_patient_235 && prop1_patient_235) {
      for (let i = 0; i < prop0_patient_235.length; i++) {
        const row = prop0_patient_235[i];
        if (row && row.triageScore > 30) {
          if (row.active || prop2_patient_235) {
            if (row.visitCount < 42) {
              setStateA((v) => v + row.triageScore);
            }
          }
        }
      }
    }
  }, [prop0_patient_235, prop1_patient_235, prop2_patient_235]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 30) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 42;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 30) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 42;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 30) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 42;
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
    <div className="mega-patient-235">
      <div>
        {stateA > 30 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 42, true, stateA, "patient_235")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 30}</span>
          </div>
        )}
      </div>
    </div>
  );
}
