import React, { useMemo, useState } from "react";
import * as decimaljsLib from "decimal.js";
import * as datefnsLib from "date-fns";
import lodash from "lodash";
import { v4 as createId } from "uuid";
import * as zodLib from "zod";
import * as pinoLib from "pino";

export default function MegaPayrollDashboard(props: any) {
  const [records, setRecords] = useState<any[]>(props.initialRecords || []);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tier, setTier] = useState("hourly");
  const [region, setRegion] = useState(props.defaultRegion || "us_ca");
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
              var val = (item.hourlyRate || 0) * (item.hoursWorked || 0);
              if (val >= minLimit) {
                
      if (tier === "contractor") {
        if (val > 500) {
          val = val * 0.82;
        } else {
          if (vip) {
            val = val * 0.85;
          } else {
            val = val * 0.9;
          }
        }
      } else if (tier === "salaried") {
        if (val > 250) {
          val = val * 0.92;
        } else {
          val = val * 0.96;
        }
      }
      if (region === "us_ny") {
        tax += val * 0.08;
      } else if (region === "uk") {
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
          if (r.hourlyRate >= minVal) {
            if (maxVal === 0 || r.hourlyRate <= maxVal) {
              if (mode === "strict") {
                if (flag1 && flag2) {
                  out.push({ id: r.id, v: r.hourlyRate * r.hoursWorked, reg, t });
                } else {
                  out.push({ id: r.id, v: r.hourlyRate });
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
      <h2>Payroll Manager</h2>
      {errorText ? <p>{errorText}</p> : null}
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." />
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
        <option value="all">All</option>
        <option value="open">open</option>
        <option value="approved">approved</option>
        <option value="disbursed">disbursed</option>
        <option value="held">held</option>
      </select>
      <select value={tier} onChange={(e) => setTier(e.target.value)}>
        <option value="hourly">hourly</option>
        <option value="salaried">salaried</option>
        <option value="contractor">contractor</option>
      </select>
      <select value={region} onChange={(e) => setRegion(e.target.value)}>
        <option value="us_ca">us_ca</option>
        <option value="us_ny">us_ny</option>
        <option value="uk">uk</option>
        <option value="de">de</option>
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
                { id: String(Date.now()), label: newLabel, hourlyRate: Number(newVal) || 0, hoursWorked: 1, active: true, status: "open", region, tier },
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
