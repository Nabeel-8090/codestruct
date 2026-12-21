import React, { useState, useEffect } from "react";
import { unix as dep_0_8 } from "dayjs";
import { Subject as dep_1_8 } from "rxjs";
import { pipe as dep_2_8 } from "ramda";
import { stringify as dep_3_8 } from "qs";
import { produce as dep_4_8 } from "immer";
import { cloneDeep as dep_5_8 } from "lodash";
import { object as dep_6_8 } from "zod";

export default function LiteCampaignMegaView_8({ prop0_campaign_8, prop1_campaign_8, prop2_campaign_8, prop3_campaign_8, prop4_campaign_8, prop5_campaign_8, prop6_campaign_8 }) {
  const [stateA, setStateA] = useState(19);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_campaign_8 && prop1_campaign_8) {
      for (let i = 0; i < prop0_campaign_8.length; i++) {
        const row = prop0_campaign_8[i];
        if (row && row.clickRate > 35) {
          if (row.active || prop2_campaign_8) {
            if (row.impressionCount < 67) {
              setStateA((v) => v + row.clickRate);
            }
          }
        }
      }
    }
  }, [prop0_campaign_8, prop1_campaign_8, prop2_campaign_8]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 35) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 67;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 35) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 67;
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
    <div className="mega-campaign-8">
      <div>
        {stateA > 35 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 67, true, stateA, "campaign_8")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 35}</span>
          </div>
        )}
      </div>
    </div>
  );
}
