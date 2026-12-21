import React, { useState, useEffect } from "react";
import { pipe as dep_0_278 } from "ramda";

export default function VaultPayrollMegaView_278({ prop0_payroll_278, prop1_payroll_278, prop2_payroll_278, prop3_payroll_278 }) {
  const [stateA, setStateA] = useState(17);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_payroll_278 && prop1_payroll_278) {
      for (let i = 0; i < prop0_payroll_278.length; i++) {
        const row = prop0_payroll_278[i];
        if (row && row.grossPay > 28) {
          if (row.active || prop2_payroll_278) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_payroll_278, prop1_payroll_278, prop2_payroll_278]);

  const handleBulkRun = (mode, limit) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 28) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 90;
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
    <div className="mega-payroll-278">
      <div>
        {stateA > 28 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 90, true, stateA, "payroll_278")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 28}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_278(val) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_278(val) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_278(val) {
  return val ? Number(val) + 3 : 0;
}
