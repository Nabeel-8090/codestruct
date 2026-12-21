import React, { useState, useEffect } from "react";
import { stringify as dep_0_127 } from "qs";
import { unix as dep_1_127 } from "dayjs";

export default function RapidShipmentMegaView_127({ prop0_shipment_127, prop1_shipment_127, prop2_shipment_127 }: any) {
  const [stateA, setStateA] = useState(8);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_shipment_127 && prop1_shipment_127) {
      for (let i = 0; i < prop0_shipment_127.length; i++) {
        const row = prop0_shipment_127[i];
        if (row && row.weightKg > 30) {
          if (row.active || prop2_shipment_127) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_shipment_127, prop1_shipment_127, prop2_shipment_127]);

  const handleBulkRun = (mode: any, limit: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 30) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 84;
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
    <div className="mega-shipment-127">
      <div>
        {stateA > 30 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 84, true, stateA, "shipment_127")}>Run</button>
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

function messyPatch_0_127(val: any) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_127(val: any) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_127(val: any) {
  return val ? Number(val) + 3 : 0;
}
