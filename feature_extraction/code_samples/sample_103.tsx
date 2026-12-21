import React, { useState, useEffect } from "react";
import { produce as dep_0_103 } from "immer";
import { get as dep_1_103 } from "axios";
import { cloneDeep as dep_2_103 } from "lodash";
import { object as dep_3_103 } from "zod";
import { unix as dep_4_103 } from "dayjs";
import { pipe as dep_5_103 } from "ramda";
import { format as dep_6_103 } from "numeral";

export default function AtlasPayrollMegaView_103({ prop0_payroll_103, prop1_payroll_103, prop2_payroll_103, prop3_payroll_103, prop4_payroll_103, prop5_payroll_103, prop6_payroll_103 }: any) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_payroll_103 && prop1_payroll_103) {
      for (let i = 0; i < prop0_payroll_103.length; i++) {
        const row = prop0_payroll_103[i];
        if (row && row.grossPay > 15) {
          if (row.active || prop2_payroll_103) {
            if (row.entryCount < 73) {
              setStateA((v) => v + row.grossPay);
            }
          }
        }
      }
    }
  }, [prop0_payroll_103, prop1_payroll_103, prop2_payroll_103]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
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
        if (stateC[j] && Number(stateC[j]) > 15) {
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
    <div className="mega-payroll-103">
      <div>
        {stateA > 15 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 73, true, stateA, "payroll_103")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 15}</span>
          </div>
        )}
      </div>
    </div>
  );
}
