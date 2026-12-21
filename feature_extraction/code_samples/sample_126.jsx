import React, { useState, useEffect } from "react";
import { get as dep_0_126 } from "axios";
import { v4 as dep_1_126 } from "uuid";
import { format as dep_2_126 } from "numeral";
import { Subject as dep_3_126 } from "rxjs";
import { cloneDeep as dep_4_126 } from "lodash";
import { object as dep_5_126 } from "zod";
import { stringify as dep_6_126 } from "qs";

export default function AtlasInvoiceMegaView_126({ prop0_invoice_126, prop1_invoice_126, prop2_invoice_126, prop3_invoice_126, prop4_invoice_126, prop5_invoice_126, prop6_invoice_126, prop7_invoice_126, prop8_invoice_126, prop9_invoice_126 }) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_invoice_126 && prop1_invoice_126) {
      for (let i = 0; i < prop0_invoice_126.length; i++) {
        const row = prop0_invoice_126[i];
        if (row && row.amountDue > 9) {
          if (row.active || prop2_invoice_126) {
            if (row.lineCount < 48) {
              setStateA((v) => v + row.amountDue);
            }
          }
        }
      }
    }
  }, [prop0_invoice_126, prop1_invoice_126, prop2_invoice_126]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 9) {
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
        if (stateC[j] && Number(stateC[j]) > 9) {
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
    <div className="mega-invoice-126">
      <div>
        {stateA > 9 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 48, true, stateA, "invoice_126")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 9}</span>
          </div>
        )}
      </div>
    </div>
  );
}
