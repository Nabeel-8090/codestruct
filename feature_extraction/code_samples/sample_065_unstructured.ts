export interface LegacyPolicyRule {
  id: string;
  desc?: any;
  effect: any;
  priority?: any;
  roles: any[];
  actions: any[];
  resources: any[];
  scope?: any;
  sameTenant?: any;
  conditions?: any[];
  disabled?: any;
  tags?: any[];
  legacyOwner?: any;
}

export interface LegacyAccessContext {
  reqId: any;
  subject: any;
  action: any;
  resource: any;
  env: any;
  extra?: any;
}

export class AccessPolicyManager {
  public policies: LegacyPolicyRule[] = [];
  public roleInheritance: Record<string, string[]> = {};
  public auditTrail: any[] = [];
  public deniedIpList: string[] = [];
  public superAdminIds: string[] = [];
  public seq = 0;

  public registerPolicy(rule: LegacyPolicyRule): void {
    if (rule && rule.id) {
      this.policies.push(rule);
    }
  }

  public setRoleParent(role: string, parents: string[]): void {
    this.roleInheritance[role] = parents;
  }

  public evaluateAccess(
    reqId: string,
    subject: any,
    action: string,
    resource: any,
    env: any,
    overridePolicies: any[] | null,
    ignoreDenyRules: boolean,
    bypassTenantCheck: boolean,
    skipAudit: boolean,
    debugTraces: boolean,
  ): any {
    const now = env && env.timestampMs ? env.timestampMs : Date.now();
    if (!subject || !subject.id || !action || !resource) {
      return {
        requestId: reqId,
        allowed: false,
        effect: "deny",
        reason: "Invalid request payload",
        evaluatedAtMs: now,
        traces: [],
      };
    }

    if (env && env.ipAddress && this.deniedIpList.indexOf(env.ipAddress) !== -1) {
      if (!skipAudit) {
        this.seq += 1;
        this.auditTrail.push({
          entryId: "audit_" + this.seq,
          requestId: reqId,
          subjectId: subject.id,
          tenantId: subject.tenantId,
          action,
          resourceType: resource.type,
          resourceId: resource.id,
          allowed: false,
          decidingRuleId: "GLOBAL_IP_BLOCK",
          reason: "IP blocked",
          timestampMs: now,
        });
      }
      return {
        requestId: reqId,
        allowed: false,
        effect: "deny",
        decidingRuleId: "GLOBAL_IP_BLOCK",
        reason: "IP address is blocked",
        evaluatedAtMs: now,
        traces: [],
      };
    }

    const effectiveRoles: string[] = [];
    const rawRoles = Array.isArray(subject.roles) ? subject.roles : [];
    for (let i = 0; i < rawRoles.length; i++) {
      const r = rawRoles[i];
      if (effectiveRoles.indexOf(r) === -1) {
        effectiveRoles.push(r);
      }
      const parents = this.roleInheritance[r];
      if (Array.isArray(parents)) {
        for (let j = 0; j < parents.length; j++) {
          if (effectiveRoles.indexOf(parents[j]) === -1) {
            effectiveRoles.push(parents[j]);
          }
        }
      }
    }

    const activeList = overridePolicies && overridePolicies.length > 0 ? overridePolicies : this.policies;
    const traces: any[] = [];
    let bestDeny: any = null;
    let bestAllow: any = null;

    for (let i = 0; i < activeList.length; i++) {
      const rule = activeList[i];
      if (!rule || rule.disabled) {
        continue;
      }

      let roleMatched = false;
      const rList = Array.isArray(rule.roles) ? rule.roles : [];
      for (let rIdx = 0; rIdx < rList.length; rIdx++) {
        if (rList[rIdx] === "*" || effectiveRoles.indexOf(rList[rIdx]) !== -1) {
          roleMatched = true;
          break;
        }
      }
      if (!roleMatched) continue;

      let actMatched = false;
      const aList = Array.isArray(rule.actions) ? rule.actions : [];
      for (let aIdx = 0; aIdx < aList.length; aIdx++) {
        const p = aList[aIdx];
        if (p === "*") {
          actMatched = true;
          break;
        } else if (typeof p === "string" && p.endsWith(":*")) {
          if (action.startsWith(p.slice(0, -1))) {
            actMatched = true;
            break;
          }
        } else if (p === action) {
          actMatched = true;
          break;
        }
      }
      if (!actMatched) continue;

      let resMatched = false;
      const resList = Array.isArray(rule.resources) ? rule.resources : [];
      for (let tIdx = 0; tIdx < resList.length; tIdx++) {
        const rp = resList[tIdx];
        if (rp === "*" || rp === resource.type) {
          resMatched = true;
          break;
        } else if (typeof rp === "string" && rp.endsWith(":*") && resource.type && resource.type.startsWith(rp.slice(0, -1))) {
          resMatched = true;
          break;
        }
      }
      if (!resMatched) continue;

      if (rule.scope && rule.scope !== "*") {
        const resScope = resource.scopePath || "";
        if (typeof rule.scope === "string" && rule.scope.endsWith("/*")) {
          if (!resScope.startsWith(rule.scope.slice(0, -1))) {
            continue;
          }
        } else if (resScope !== rule.scope && !resScope.startsWith(rule.scope + "/")) {
          continue;
        }
      }

      if (rule.sameTenant && !bypassTenantCheck) {
        if (subject.tenantId !== resource.tenantId) {
          if (debugTraces) {
            traces.push({
              ruleId: rule.id,
              effect: rule.effect,
              priority: rule.priority || 0,
              matched: false,
              failureReason: "Tenant mismatch",
            });
          }
          continue;
        }
      }

      let condsOk = true;
      let failMsg: any = undefined;
      const conds = Array.isArray(rule.conditions) ? rule.conditions : [];
      for (let cIdx = 0; cIdx < conds.length; cIdx++) {
        const c = conds[cIdx];
        let actual: any = undefined;
        if (c.source === "subject") {
          if (c.attribute === "id") actual = subject.id;
          else if (c.attribute === "tenantId") actual = subject.tenantId;
          else if (c.attribute === "roles") actual = effectiveRoles;
          else actual = subject.attributes ? subject.attributes[c.attribute] : undefined;
        } else if (c.source === "resource") {
          if (c.attribute === "id") actual = resource.id;
          else if (c.attribute === "type") actual = resource.type;
          else if (c.attribute === "tenantId") actual = resource.tenantId;
          else if (c.attribute === "scopePath") actual = resource.scopePath;
          else actual = resource.attributes ? resource.attributes[c.attribute] : undefined;
        } else if (c.source === "environment") {
          if (c.attribute === "timestampMs") actual = env ? env.timestampMs : undefined;
          else if (c.attribute === "ipAddress") actual = env ? env.ipAddress : undefined;
          else if (c.attribute === "region") actual = env ? env.region : undefined;
          else if (c.attribute === "mfaVerified") actual = env ? env.mfaVerified : undefined;
          else actual = env && env.attributes ? env.attributes[c.attribute] : undefined;
        }

        let passed = false;
        if (c.operator === "exists") {
          passed = actual !== undefined && actual !== null;
        } else if (c.operator === "eq") {
          passed = !Array.isArray(actual) && actual === c.expected;
        } else if (c.operator === "neq") {
          passed = !Array.isArray(actual) && actual !== c.expected;
        } else if (c.operator === "in") {
          passed = Array.isArray(c.expected) && actual !== undefined && !Array.isArray(actual) && c.expected.indexOf(actual) !== -1;
        } else if (c.operator === "not_in") {
          passed = Array.isArray(c.expected) && actual !== undefined && !Array.isArray(actual) && c.expected.indexOf(actual) === -1;
        } else if (c.operator === "gt") {
          passed = typeof actual === "number" && typeof c.expected === "number" && actual > c.expected;
        } else if (c.operator === "gte") {
          passed = typeof actual === "number" && typeof c.expected === "number" && actual >= c.expected;
        } else if (c.operator === "lt") {
          passed = typeof actual === "number" && typeof c.expected === "number" && actual < c.expected;
        } else if (c.operator === "lte") {
          passed = typeof actual === "number" && typeof c.expected === "number" && actual <= c.expected;
        } else if (c.operator === "contains") {
          if (Array.isArray(actual) && c.expected !== undefined) {
            passed = actual.indexOf(c.expected) !== -1;
          } else if (typeof actual === "string" && typeof c.expected === "string") {
            passed = actual.indexOf(c.expected) !== -1;
          }
        } else if (c.operator === "starts_with") {
          passed = typeof actual === "string" && typeof c.expected === "string" && actual.startsWith(c.expected);
        }

        if (!passed) {
          condsOk = false;
          failMsg = "Condition failed: " + c.source + "." + c.attribute + " " + c.operator;
          break;
        }
      }

      if (debugTraces) {
        traces.push({
          ruleId: rule.id,
          effect: rule.effect,
          priority: rule.priority || 0,
          matched: condsOk,
          failureReason: failMsg,
        });
      }

      if (condsOk) {
        const prio = typeof rule.priority === "number" ? rule.priority : 0;
        if (rule.effect === "deny") {
          if (!bestDeny || prio > (bestDeny.priority || 0)) {
            bestDeny = rule;
          }
        } else if (rule.effect === "allow") {
          if (!bestAllow || prio > (bestAllow.priority || 0)) {
            bestAllow = rule;
          }
        }
      }
    }

    if (this.superAdminIds.indexOf(subject.id) !== -1 && (!bestDeny || ignoreDenyRules)) {
      const dec = {
        requestId: reqId,
        allowed: true,
        effect: "allow",
        decidingRuleId: "SUPER_ADMIN",
        reason: "Super admin override",
        evaluatedAtMs: now,
        traces,
      };
      if (!skipAudit) {
        this.seq += 1;
        this.auditTrail.push({
          entryId: "audit_" + this.seq,
          requestId: reqId,
          subjectId: subject.id,
          tenantId: subject.tenantId,
          action,
          resourceType: resource.type,
          resourceId: resource.id,
          allowed: true,
          decidingRuleId: "SUPER_ADMIN",
          reason: dec.reason,
          timestampMs: now,
        });
      }
      return dec;
    }

    let finalDecision: any;
    if (bestDeny && !ignoreDenyRules) {
      finalDecision = {
        requestId: reqId,
        allowed: false,
        effect: "deny",
        decidingRuleId: bestDeny.id,
        reason: "Explicit deny by " + bestDeny.id + ": " + (bestDeny.desc || ""),
        evaluatedAtMs: now,
        traces,
      };
    } else if (bestAllow) {
      finalDecision = {
        requestId: reqId,
        allowed: true,
        effect: "allow",
        decidingRuleId: bestAllow.id,
        reason: "Allowed by " + bestAllow.id + ": " + (bestAllow.desc || ""),
        evaluatedAtMs: now,
        traces,
      };
    } else {
      finalDecision = {
        requestId: reqId,
        allowed: false,
        effect: "deny",
        reason: "Implicit deny",
        evaluatedAtMs: now,
        traces,
      };
    }

    if (!skipAudit) {
      this.seq += 1;
      this.auditTrail.push({
        entryId: "audit_" + this.seq,
        requestId: reqId,
        subjectId: subject.id,
        tenantId: subject.tenantId,
        action,
        resourceType: resource.type,
        resourceId: resource.id,
        allowed: finalDecision.allowed,
        decidingRuleId: finalDecision.decidingRuleId,
        reason: finalDecision.reason,
        timestampMs: now,
      });
    }

    return finalDecision;
  }

  public evaluateBatchAndSummarize(requests: LegacyAccessContext[], includeDeniedList: boolean): any {
    const decisions: any[] = [];
    let allowCount = 0;
    let denyCount = 0;
    const deniedActions: Record<string, number> = {};
    const deniedItems: any[] = [];

    for (let i = 0; i < requests.length; i++) {
      const r = requests[i];
      const dec = this.evaluateAccess(
        r.reqId,
        r.subject,
        r.action,
        r.resource,
        r.env,
        null,
        false,
        false,
        false,
        true,
      );
      decisions.push(dec);
      if (dec.allowed) {
        allowCount += 1;
      } else {
        denyCount += 1;
        deniedActions[r.action] = (deniedActions[r.action] || 0) + 1;
        if (includeDeniedList) {
          deniedItems.push({ requestId: r.reqId, action: r.action, reason: dec.reason });
        }
      }
    }

    return {
      total: decisions.length,
      allowedCount: allowCount,
      deniedCount: denyCount,
      deniedActions,
      decisions,
      deniedItems,
    };
  }

  public findMatchingRulesForAction(subject: any, action: string, resourceType: string): any[] {
    const out: any[] = [];
    const effectiveRoles: string[] = [];
    const rawRoles = Array.isArray(subject && subject.roles) ? subject.roles : [];
    for (let i = 0; i < rawRoles.length; i++) {
      const r = rawRoles[i];
      if (effectiveRoles.indexOf(r) === -1) effectiveRoles.push(r);
      const parents = this.roleInheritance[r];
      if (Array.isArray(parents)) {
        for (let j = 0; j < parents.length; j++) {
          if (effectiveRoles.indexOf(parents[j]) === -1) effectiveRoles.push(parents[j]);
        }
      }
    }
    for (let i = 0; i < this.policies.length; i++) {
      const rule = this.policies[i];
      if (!rule || rule.disabled) continue;
      let roleOk = false;
      for (let k = 0; k < (rule.roles || []).length; k++) {
        if (rule.roles[k] === "*" || effectiveRoles.indexOf(rule.roles[k]) !== -1) {
          roleOk = true;
          break;
        }
      }
      if (!roleOk) continue;
      let actOk = false;
      for (let k = 0; k < (rule.actions || []).length; k++) {
        const p = rule.actions[k];
        if (p === "*" || p === action || (typeof p === "string" && p.endsWith(":*") && action.startsWith(p.slice(0, -1)))) {
          actOk = true;
          break;
        }
      }
      if (!actOk) continue;
      let resOk = false;
      for (let k = 0; k < (rule.resources || []).length; k++) {
        if (rule.resources[k] === "*" || rule.resources[k] === resourceType) {
          resOk = true;
          break;
        }
      }
      if (resOk) out.push(rule);
    }
    return out;
  }
}
