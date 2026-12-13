import React, { useMemo, useState } from "react";
import axios from "axios";
import * as datefnsLib from "date-fns";
import { v4 as createId } from "uuid";
import lodash from "lodash";
import ramda from "ramda";
import * as winstonLib from "winston";

export default function MegaShipmentDashboard(props: any) {
  const [records, setRecords] = useState<any[]>(props.initialRecords || []);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tier, setTier] = useState("ground");
  const [region, setRegion] = useState(props.defaultRegion || "domestic");
  const [vip, setVip] = useState(false);
  const [activeOnly, setActiveOnly] = useState(true);
  const [newLabel, setNewLabel] = useState("");
  const [newVal, setNewVal] = useState("10");
  const [errorText, setErrorText] = useState("");

  function computeEverything(
    list: any[],
    q: string,
    st: string,
    t: string,
    reg: string,
    onlyActive: boolean,
    isVip: boolean,
    minLimit: number
  ) {
    var total = 0;
    var tax = 0;
    var shown = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (item) {
        if (!onlyActive || item.active) {
          if (st === "all" || item.status === st) {
            if (!q || (item.label && item.label.toLowerCase().indexOf(q.toLowerCase()) !== -1)) {
              var val = (item.weightKg || 0) * (item.boxes || 0);
              if (val >= minLimit) {
                
      if (tier === "priority") {
        if (val > 500) {
          val = val * 0.82;
        } else {
          if (vip) {
            val = val * 0.85;
          } else {
            val = val * 0.9;
          }
        }
      } else if (tier === "air") {
        if (val > 250) {
          val = val * 0.92;
        } else {
          val = val * 0.96;
        }
      }
      if (region === "canada") {
        tax += val * 0.08;
      } else if (region === "eu") {
        tax += val * 0.06;
      } else {
        tax += val * 0.05;
      }

                
      if (val < 0) { val = 0; }
      if (tax < 0) { tax = 0; }
      if (val < 0) { val = 0; }
      if (tax < 0) { tax = 0; }

                total += val;
                shown.push(item);
              }
            }
          }
        }
      }
    }
    return { total: Math.round((total + tax) * 100) / 100, shown };
  }

  function validateAndExportAll(
    list: any[],
    mode: string,
    reg: string,
    t: string,
    minVal: number,
    maxVal: number,
    flag1: boolean,
    flag2: boolean
  ) {
    var out = [];
    var errs = [];
    for (var k = 0; k < list.length; k++) {
      var r = list[k];
      if (r) {
        if (r.active) {
          if (r.weightKg >= minVal) {
            if (maxVal === 0 || r.weightKg <= maxVal) {
              if (mode === "strict") {
                if (flag1 && flag2) {
                  out.push({ id: r.id, v: r.weightKg * r.boxes, reg, t });
                } else {
                  out.push({ id: r.id, v: r.weightKg });
                }
              } else {
                out.push(r);
              }
            } else {
              errs.push("Exceeds max " + r.id);
            }
          } else {
            errs.push("Below min " + r.id);
          }
        } else {
          errs.push("Inactive " + r.id);
        }
      }
    }
    if (errs.length > 0) {
      setErrorText(errs.join(", "));
    }
    return out;
  }

  var computed = computeEverything(records, query, statusFilter, tier, region, activeOnly, vip, 0);

  return (
    <div>
      <h2>Shipment Manager</h2>
      {errorText ? <p>{errorText}</p> : null}
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." />
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
        <option value="all">All</option>
        <option value="queued">queued</option>
        <option value="in_transit">in_transit</option>
        <option value="customs">customs</option>
        <option value="delivered">delivered</option>
      </select>
      <select value={tier} onChange={(e) => setTier(e.target.value)}>
        <option value="ground">ground</option>
        <option value="air">air</option>
        <option value="priority">priority</option>
      </select>
      <select value={region} onChange={(e) => setRegion(e.target.value)}>
        <option value="domestic">domestic</option>
        <option value="canada">canada</option>
        <option value="eu">eu</option>
        <option value="asia">asia</option>
      </select>
      <label>
        <input type="checkbox" checked={activeOnly} onChange={(e) => setActiveOnly(e.target.checked)} />
        Active only
      </label>
      <label>
        <input type="checkbox" checked={vip} onChange={(e) => setVip(e.target.checked)} />
        VIP pricing
      </label>
      <div>
        <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Label" />
        <input value={newVal} onChange={(e) => setNewVal(e.target.value)} />
        <button
          onClick={() => {
            if (!newLabel.trim()) {
              setErrorText("Label required");
            } else {
              setErrorText("");
              setRecords([
                ...records,
                { id: String(Date.now()), label: newLabel, weightKg: Number(newVal) || 0, boxes: 1, active: true, status: "queued", region, tier },
              ]);
              setNewLabel("");
            }
          }}
        >
          Add
        </button>
      </div>
      <p>Total: {computed.total} ({computed.shown.length} items)</p>
      <ul>
        {computed.shown.map((r: any) => (
          <li key={r.id}>
            {r.label} - {r.status} - {r.active ? "Active" : "Paused"}
            <button
              onClick={() =>
                setRecords(records.map((x: any) => (x.id === r.id ? { ...x, active: !x.active } : x)))
              }
            >
              Toggle
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
