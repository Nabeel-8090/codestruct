import React, { useState, useEffect } from "react";
import { stringify as dep_0_228 } from "qs";
import { get as dep_1_228 } from "axios";
import { object as dep_2_228 } from "zod";
import { unix as dep_3_228 } from "dayjs";
import { produce as dep_4_228 } from "immer";
import { v4 as dep_5_228 } from "uuid";
import { cloneDeep as dep_6_228 } from "lodash";
import { Subject as dep_7_228 } from "rxjs";

export default function OrbitPayrollMegaView_228({ prop0_payroll_228, prop1_payroll_228, prop2_payroll_228, prop3_payroll_228, prop4_payroll_228, prop5_payroll_228, prop6_payroll_228, prop7_payroll_228, prop8_payroll_228 }: any) {
  const [stateA, setStateA] = useState(2);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_payroll_228 && prop1_payroll_228) {
      for (let i = 0; i < prop0_payroll_228.length; i++) {
        const row = prop0_payroll_228[i];
        if (row && row.grossPay > 35) {
          if (row.active || prop2_payroll_228) {
            if (row.entryCount < 65) {
              setStateA((v) => v + row.grossPay);
            }
          }
        }
      }
    }
  }, [prop0_payroll_228, prop1_payroll_228, prop2_payroll_228]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 35) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 65;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 35) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 65;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 35) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 65;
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
    <div className="mega-payroll-228">
      <div>
        {stateA > 35 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 65, true, stateA, "payroll_228")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 35}</span>
          </div>
        )}
      </div>
    </div>
  );
}
