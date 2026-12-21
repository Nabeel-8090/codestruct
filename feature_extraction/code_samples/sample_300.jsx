import React, { useState, useEffect } from "react";
import { Subject as dep_0_300 } from "rxjs";

export default function GridOrderMegaView_300({ prop0_order_300, prop1_order_300, prop2_order_300 }) {
  const [stateA, setStateA] = useState(14);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_order_300 && prop1_order_300) {
      for (let i = 0; i < prop0_order_300.length; i++) {
        const row = prop0_order_300[i];
        if (row && row.subtotal > 12) {
          if (row.active || prop2_order_300) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_order_300, prop1_order_300, prop2_order_300]);

  const handleBulkRun = (mode, limit) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 12) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 74;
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
    <div className="mega-order-300">
      <div>
        {stateA > 12 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 74, true, stateA, "order_300")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 12}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_300(val) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_300(val) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_300(val) {
  return val ? Number(val) + 3 : 0;
}
