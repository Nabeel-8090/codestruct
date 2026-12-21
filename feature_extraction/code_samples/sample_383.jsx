import React, { useState, useEffect } from "react";
import { get as dep_0_383 } from "axios";
import { stringify as dep_1_383 } from "qs";
import { pipe as dep_2_383 } from "ramda";
import { Subject as dep_3_383 } from "rxjs";
import { produce as dep_4_383 } from "immer";
import { v4 as dep_5_383 } from "uuid";
import { format as dep_6_383 } from "numeral";

export default function BeaconCampaignMegaView_383({ prop0_campaign_383, prop1_campaign_383, prop2_campaign_383, prop3_campaign_383, prop4_campaign_383, prop5_campaign_383, prop6_campaign_383, prop7_campaign_383 }) {
  const [stateA, setStateA] = useState(18);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_campaign_383 && prop1_campaign_383) {
      for (let i = 0; i < prop0_campaign_383.length; i++) {
        const row = prop0_campaign_383[i];
        if (row && row.clickRate > 17) {
          if (row.active || prop2_campaign_383) {
            if (row.impressionCount < 42) {
              setStateA((v) => v + row.clickRate);
            }
          }
        }
      }
    }
  }, [prop0_campaign_383, prop1_campaign_383, prop2_campaign_383]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 42;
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
            sum += Number(stateC[j]) + 42;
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
            sum += Number(stateC[j]) + 42;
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
    <div className="mega-campaign-383">
      <div>
        {stateA > 17 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 42, true, stateA, "campaign_383")}>Run</button>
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
