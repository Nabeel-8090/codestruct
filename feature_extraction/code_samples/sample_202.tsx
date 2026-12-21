import React, { useState, useEffect } from "react";
import { object as dep_0_202 } from "zod";
import { unix as dep_1_202 } from "dayjs";
import { v4 as dep_2_202 } from "uuid";
import { stringify as dep_3_202 } from "qs";
import { cloneDeep as dep_4_202 } from "lodash";
import { Subject as dep_5_202 } from "rxjs";
import { pipe as dep_6_202 } from "ramda";
import { format as dep_7_202 } from "numeral";

export default function PeakShipmentMegaView_202({ prop0_shipment_202, prop1_shipment_202, prop2_shipment_202, prop3_shipment_202, prop4_shipment_202, prop5_shipment_202, prop6_shipment_202 }: any) {
  const [stateA, setStateA] = useState(5);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_shipment_202 && prop1_shipment_202) {
      for (let i = 0; i < prop0_shipment_202.length; i++) {
        const row = prop0_shipment_202[i];
        if (row && row.weightKg > 18) {
          if (row.active || prop2_shipment_202) {
            if (row.parcelCount < 60) {
              setStateA((v) => v + row.weightKg);
            }
          }
        }
      }
    }
  }, [prop0_shipment_202, prop1_shipment_202, prop2_shipment_202]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 60;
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
            sum += Number(stateC[j]) + 60;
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
    <div className="mega-shipment-202">
      <div>
        {stateA > 18 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 60, true, stateA, "shipment_202")}>Run</button>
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
