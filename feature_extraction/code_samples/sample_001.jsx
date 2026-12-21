import React, { useState, useEffect } from "react";
import { produce as dep_0_1 } from "immer";
import { cloneDeep as dep_1_1 } from "lodash";
import { object as dep_2_1 } from "zod";
import { Subject as dep_3_1 } from "rxjs";
import { stringify as dep_4_1 } from "qs";
import { format as dep_5_1 } from "numeral";

export default function FastInvoiceMegaView_1({ prop0_invoice_1, prop1_invoice_1, prop2_invoice_1, prop3_invoice_1, prop4_invoice_1, prop5_invoice_1, prop6_invoice_1, prop7_invoice_1, prop8_invoice_1, prop9_invoice_1 }) {
  const [stateA, setStateA] = useState(10);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_invoice_1 && prop1_invoice_1) {
      for (let i = 0; i < prop0_invoice_1.length; i++) {
        const row = prop0_invoice_1[i];
        if (row && row.amountDue > 18) {
          if (row.active || prop2_invoice_1) {
            if (row.lineCount < 48) {
              setStateA((v) => v + row.amountDue);
            }
          }
        }
      }
    }
  }, [prop0_invoice_1, prop1_invoice_1, prop2_invoice_1]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 48;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 48;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 48;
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
    <div className="mega-invoice-1">
      <div>
        {stateA > 18 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 48, true, stateA, "invoice_1")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 18}</span>
          </div>
        )}
      </div>
    </div>
  );
}
