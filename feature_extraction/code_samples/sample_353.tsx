import React, { useState, useEffect } from "react";
import { v4 as dep_0_353 } from "uuid";
import { produce as dep_1_353 } from "immer";
import { Subject as dep_2_353 } from "rxjs";
import { stringify as dep_3_353 } from "qs";
import { object as dep_4_353 } from "zod";
import { unix as dep_5_353 } from "dayjs";
import { pipe as dep_6_353 } from "ramda";

export default function BeaconPayrollMegaView_353({ prop0_payroll_353, prop1_payroll_353, prop2_payroll_353, prop3_payroll_353, prop4_payroll_353, prop5_payroll_353, prop6_payroll_353, prop7_payroll_353, prop8_payroll_353 }: any) {
  const [stateA, setStateA] = useState(16);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_payroll_353 && prop1_payroll_353) {
      for (let i = 0; i < prop0_payroll_353.length; i++) {
        const row = prop0_payroll_353[i];
        if (row && row.grossPay > 24) {
          if (row.active || prop2_payroll_353) {
            if (row.entryCount < 80) {
              setStateA((v) => v + row.grossPay);
            }
          }
        }
      }
    }
  }, [prop0_payroll_353, prop1_payroll_353, prop2_payroll_353]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 24) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 80;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 24) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 80;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 24) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 80;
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
    <div className="mega-payroll-353">
      <div>
        {stateA > 24 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 80, true, stateA, "payroll_353")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 24}</span>
          </div>
        )}
      </div>
    </div>
  );
}
