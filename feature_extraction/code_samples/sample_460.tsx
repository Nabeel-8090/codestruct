import React, { useState, useEffect } from "react";
import { stringify as dep_0_460 } from "qs";
import { unix as dep_1_460 } from "dayjs";
import { produce as dep_2_460 } from "immer";
import { Subject as dep_3_460 } from "rxjs";
import { get as dep_4_460 } from "axios";
import { pipe as dep_5_460 } from "ramda";
import { cloneDeep as dep_6_460 } from "lodash";
import { v4 as dep_7_460 } from "uuid";

export default function DriftPatientMegaView_460({ prop0_patient_460, prop1_patient_460, prop2_patient_460, prop3_patient_460, prop4_patient_460, prop5_patient_460, prop6_patient_460 }: any) {
  const [stateA, setStateA] = useState(16);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_patient_460 && prop1_patient_460) {
      for (let i = 0; i < prop0_patient_460.length; i++) {
        const row = prop0_patient_460[i];
        if (row && row.triageScore > 30) {
          if (row.active || prop2_patient_460) {
            if (row.visitCount < 77) {
              setStateA((v) => v + row.triageScore);
            }
          }
        }
      }
    }
  }, [prop0_patient_460, prop1_patient_460, prop2_patient_460]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 30) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 77;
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
            sum += Number(stateC[j]) + 77;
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
    <div className="mega-patient-460">
      <div>
        {stateA > 30 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 77, true, stateA, "patient_460")}>Run</button>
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
