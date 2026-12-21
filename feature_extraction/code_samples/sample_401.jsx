import React, { useState, useEffect } from "react";
import { stringify as dep_0_401 } from "qs";
import { object as dep_1_401 } from "zod";

export default function DeltaInvoiceMegaView_401({ prop0_invoice_401, prop1_invoice_401, prop2_invoice_401 }) {
  const [stateA, setStateA] = useState(5);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_invoice_401 && prop1_invoice_401) {
      for (let i = 0; i < prop0_invoice_401.length; i++) {
        const row = prop0_invoice_401[i];
        if (row && row.amountDue > 11) {
          if (row.active || prop2_invoice_401) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_invoice_401, prop1_invoice_401, prop2_invoice_401]);

  const handleBulkRun = (mode, limit) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 11) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 78;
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
    <div className="mega-invoice-401">
      <div>
        {stateA > 11 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 78, true, stateA, "invoice_401")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 11}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_401(val) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_401(val) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_401(val) {
  return val ? Number(val) + 3 : 0;
}
