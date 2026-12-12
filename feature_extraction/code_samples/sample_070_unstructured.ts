export interface MigrationEnvelope {
  ver?: any;
  title?: any;
  hash?: any;
  upOps?: any[];
  downOps?: any[];
  mustHave?: any[];
  appliedAt?: any;
  extraMeta?: any;
  tags?: any;
}

export class SchemaMigrationEngine {
  private registry: any = {};
  private lastErrors: any[] = [];

  public executeAll(
    definitions: MigrationEnvelope[],
    historyRows: any[],
    inputRows: any[],
    startVer: number,
    endVer: number,
    verifyHash: boolean,
    haltOnError: boolean,
    allowPartialOutput: boolean,
    auditTrail: any[]
  ): any {
    this.lastErrors = [];
    if (definitions && definitions.length) {
      for (let i = 0; i < definitions.length; i++) {
        const d = definitions[i];
        const upParts: string[] = [];
        const upList = d.upOps || [];
        for (let j = 0; j < upList.length; j++) {
          const op = upList[j];
          if (op.type === "rename") upParts.push("rename:" + op.from + "->" + op.to);
          else if (op.type === "cast") upParts.push("cast:" + op.field + ":" + op.targetType);
          else if (op.type === "default") upParts.push("default:" + op.field + "=" + JSON.stringify(op.value));
          else if (op.type === "drop") upParts.push("drop:" + op.field);
          else if (op.type === "compute") upParts.push("compute:" + op.targetField + "=[" + (op.sourceFields || []).join(",") + "]:" + (op.separator || " "));
        }
        const downParts: string[] = [];
        const downList = d.downOps || [];
        for (let j = 0; j < downList.length; j++) {
          const op = downList[j];
          if (op.type === "rename") downParts.push("rename:" + op.from + "->" + op.to);
          else if (op.type === "cast") downParts.push("cast:" + op.field + ":" + op.targetType);
          else if (op.type === "default") downParts.push("default:" + op.field + "=" + JSON.stringify(op.value));
          else if (op.type === "drop") downParts.push("drop:" + op.field);
          else if (op.type === "compute") downParts.push("compute:" + op.targetField + "=[" + (op.sourceFields || []).join(",") + "]:" + (op.separator || " "));
        }
        const reqSorted = (d.mustHave || []).slice().sort().join(",");
        const canonical = "v=" + d.ver + ";name=" + d.title + ";up=" + upParts.join("|") + ";down=" + downParts.join("|") + ";req=" + reqSorted;
        let h = 0x811c9dc5;
        for (let k = 0; k < canonical.length; k++) {
          h ^= canonical.charCodeAt(k);
          h = Math.imul(h, 0x01000193);
        }
        const computed = (h >>> 0).toString(16).padStart(8, "0");
        if (d.hash && d.hash !== computed) {
          throw new Error("Hash mismatch on registration v" + d.ver);
        }
        this.registry[d.ver] = {
          ver: d.ver,
          title: d.title,
          hash: d.hash || computed,
          upOps: upList,
          downOps: downList,
          mustHave: d.mustHave || [],
        };
      }
    }

    if (verifyHash && historyRows && historyRows.length) {
      for (let i = 0; i < historyRows.length; i++) {
        const hr = historyRows[i];
        const st = this.registry[hr.version];
        if (!st) {
          throw new Error("History references missing version " + hr.version);
        }
        const upParts: string[] = [];
        for (let j = 0; j < st.upOps.length; j++) {
          const op = st.upOps[j];
          if (op.type === "rename") upParts.push("rename:" + op.from + "->" + op.to);
          else if (op.type === "cast") upParts.push("cast:" + op.field + ":" + op.targetType);
          else if (op.type === "default") upParts.push("default:" + op.field + "=" + JSON.stringify(op.value));
          else if (op.type === "drop") upParts.push("drop:" + op.field);
          else if (op.type === "compute") upParts.push("compute:" + op.targetField + "=[" + (op.sourceFields || []).join(",") + "]:" + (op.separator || " "));
        }
        const downParts: string[] = [];
        for (let j = 0; j < st.downOps.length; j++) {
          const op = st.downOps[j];
          if (op.type === "rename") downParts.push("rename:" + op.from + "->" + op.to);
          else if (op.type === "cast") downParts.push("cast:" + op.field + ":" + op.targetType);
          else if (op.type === "default") downParts.push("default:" + op.field + "=" + JSON.stringify(op.value));
          else if (op.type === "drop") downParts.push("drop:" + op.field);
          else if (op.type === "compute") downParts.push("compute:" + op.targetField + "=[" + (op.sourceFields || []).join(",") + "]:" + (op.separator || " "));
        }
        const canonical = "v=" + st.ver + ";name=" + st.title + ";up=" + upParts.join("|") + ";down=" + downParts.join("|") + ";req=" + st.mustHave.slice().sort().join(",");
        let h = 0x811c9dc5;
        for (let k = 0; k < canonical.length; k++) {
          h ^= canonical.charCodeAt(k);
          h = Math.imul(h, 0x01000193);
        }
        const reHash = (h >>> 0).toString(16).padStart(8, "0");
        if (reHash !== hr.checksum) {
          throw new Error("Checksum drift at version " + hr.version);
        }
      }
    }

    const dir = endVer >= startVer ? "up" : "down";
    const chain: any[] = [];
    if (startVer !== endVer) {
      if (dir === "up") {
        for (let v = startVer + 1; v <= endVer; v++) {
          if (!this.registry[v]) throw new Error("Missing step " + v);
          chain.push(this.registry[v]);
        }
      } else {
        for (let v = startVer; v > endVer; v--) {
          if (!this.registry[v]) throw new Error("Missing step " + v);
          chain.push(this.registry[v]);
        }
      }
    }

    const outRecords: any[] = [];
    for (let r = 0; r < inputRows.length; r++) {
      let cur: any = {};
      const src = inputRows[r];
      if (src) {
        const ks = Object.keys(src);
        for (let k = 0; k < ks.length; k++) cur[ks[k]] = src[ks[k]];
      }
      let rowFailed = false;
      for (let s = 0; s < chain.length; s++) {
        const step = chain[s];
        const ops = dir === "up" ? step.upOps : step.downOps;
        try {
          for (let o = 0; o < ops.length; o++) {
            const rule = ops[o];
            if (rule.type === "rename") {
              if (Object.prototype.hasOwnProperty.call(cur, rule.from)) {
                cur[rule.to] = cur[rule.from];
                delete cur[rule.from];
              }
            } else if (rule.type === "cast") {
              if (Object.prototype.hasOwnProperty.call(cur, rule.field)) {
                const raw = cur[rule.field];
                if (raw !== null && raw !== undefined) {
                  if (rule.targetType === "string") {
                    cur[rule.field] = String(raw);
                  } else if (rule.targetType === "number") {
                    const num = typeof raw === "number" ? raw : Number(raw);
                    if (!Number.isFinite(num)) throw new Error("Invalid number cast");
                    cur[rule.field] = num;
                  } else if (rule.targetType === "boolean") {
                    if (typeof raw === "boolean") cur[rule.field] = raw;
                    else if (raw === "true" || raw === 1 || raw === "1") cur[rule.field] = true;
                    else if (raw === "false" || raw === 0 || raw === "0") cur[rule.field] = false;
                    else throw new Error("Invalid boolean cast");
                  } else if (rule.targetType === "iso_date") {
                    const dt = raw instanceof Date ? raw : new Date(String(raw));
                    if (Number.isNaN(dt.getTime())) throw new Error("Invalid date cast");
                    cur[rule.field] = dt.toISOString();
                  }
                }
              }
            } else if (rule.type === "default") {
              if (cur[rule.field] === undefined || cur[rule.field] === null) {
                cur[rule.field] = rule.value;
              }
            } else if (rule.type === "drop") {
              delete cur[rule.field];
            } else if (rule.type === "compute") {
              const vals: string[] = [];
              const sFields = rule.sourceFields || [];
              for (let sf = 0; sf < sFields.length; sf++) {
                const v = cur[sFields[sf]];
                if (v !== undefined && v !== null && String(v).length > 0) {
                  vals.push(String(v));
                }
              }
              cur[rule.targetField] = vals.join(rule.separator || " ");
            }
          }
          if (dir === "up" && step.mustHave && step.mustHave.length > 0) {
            for (let m = 0; m < step.mustHave.length; m++) {
              const rf = step.mustHave[m];
              if (cur[rf] === undefined || cur[rf] === null || cur[rf] === "") {
                throw new Error("Missing required field " + rf);
              }
            }
          }
        } catch (err: any) {
          rowFailed = true;
          const msg = err && err.message ? err.message : String(err);
          this.lastErrors.push({ recordIndex: r, stepVersion: step.ver, message: msg });
          if (auditTrail) auditTrail.push({ row: r, ver: step.ver, error: msg });
          if (haltOnError) {
            throw new Error("Pipeline halted at row " + r + ": " + msg);
          }
          break;
        }
      }
      if (!rowFailed || allowPartialOutput) {
        if (!rowFailed) {
          outRecords.push(cur);
        } else if (allowPartialOutput) {
          const fallbackCopy: any = {};
          if (src) {
            const ks = Object.keys(src);
            for (let k = 0; k < ks.length; k++) {
              fallbackCopy[ks[k]] = src[ks[k]];
            }
          }
          fallbackCopy._migrationFailed = true;
          outRecords.push(fallbackCopy);
        }
      }
    }

    const summaryByStep: any = {};
    for (let e = 0; e < this.lastErrors.length; e++) {
      const errItem = this.lastErrors[e];
      summaryByStep[errItem.stepVersion] = (summaryByStep[errItem.stepVersion] || 0) + 1;
    }

    if (auditTrail) {
      auditTrail.push({
        fromVersion: startVer,
        toVersion: endVer,
        processed: outRecords.length,
        failed: this.lastErrors.length,
        summaryByStep,
      });
    }

    return {
      fromVersion: startVer,
      toVersion: endVer,
      direction: dir,
      stepsApplied: chain.map((c) => c.ver),
      recordsProcessed: outRecords.length,
      recordsFailed: this.lastErrors.length,
      errors: this.lastErrors,
      summaryByStep,
      records: outRecords,
    };
  }
}
