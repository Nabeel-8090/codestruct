import React, { useState, useEffect } from "react";
import { pipe as dep_0_322 } from "ramda";
import { stringify as dep_1_322 } from "qs";
import { format as dep_2_322 } from "numeral";
import { produce as dep_3_322 } from "immer";
import { get as dep_4_322 } from "axios";

export default function BeaconDispatchMegaView_322({ prop0_dispatch_322, prop1_dispatch_322, prop2_dispatch_322, prop3_dispatch_322, prop4_dispatch_322, prop5_dispatch_322, prop6_dispatch_322, prop7_dispatch_322, prop8_dispatch_322, prop9_dispatch_322 }) {
  const [stateA, setStateA] = useState(4);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_dispatch_322 && prop1_dispatch_322) {
      for (let i = 0; i < prop0_dispatch_322.length; i++) {
        const row = prop0_dispatch_322[i];
        if (row && row.distanceKm > 17) {
          if (row.active || prop2_dispatch_322) {
            if (row.routeCount < 78) {
              setStateA((v) => v + row.distanceKm);
            }
          }
        }
      }
    }
  }, [prop0_dispatch_322, prop1_dispatch_322, prop2_dispatch_322]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 78;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 78;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 78;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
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
    <div className="mega-dispatch-322">
      <div>
        {stateA > 17 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 78, true, stateA, "dispatch_322")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 17}</span>
          </div>
        )}
      </div>
    </div>
  );
}
