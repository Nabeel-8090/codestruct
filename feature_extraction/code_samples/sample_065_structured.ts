export type PolicyEffect = "allow" | "deny";

export type ConditionOperator =
  | "eq"
  | "neq"
  | "in"
  | "not_in"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "contains"
  | "starts_with"
  | "exists";

export type AttributeSource = "subject" | "resource" | "environment";

export type AttributePrimitive = string | number | boolean;
export type AttributeValue = AttributePrimitive | readonly AttributePrimitive[];
export type AttributeBag = Readonly<Record<string, AttributeValue | undefined>>;

export interface SubjectPrincipal {
  readonly id: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
  readonly attributes: AttributeBag;
}

export interface ResourceTarget {
  readonly type: string;
  readonly id: string;
  readonly tenantId: string;
  readonly scopePath: string;
  readonly attributes: AttributeBag;
}

export interface EvaluationEnvironment {
  readonly timestampMs: number;
  readonly ipAddress?: string;
  readonly region?: string;
  readonly mfaVerified: boolean;
  readonly attributes: AttributeBag;
}

export interface AccessRequest {
  readonly requestId: string;
  readonly subject: SubjectPrincipal;
  readonly action: string;
  readonly resource: ResourceTarget;
  readonly environment: EvaluationEnvironment;
}

export interface PolicyCondition {
  readonly source: AttributeSource;
  readonly attribute: string;
  readonly operator: ConditionOperator;
  readonly expected?: AttributeValue;
}

export interface PolicyRule {
  readonly id: string;
  readonly description: string;
  readonly effect: PolicyEffect;
  readonly priority: number;
  readonly roles: readonly string[];
  readonly actions: readonly string[];
  readonly resourceTypes: readonly string[];
  readonly scopePrefix?: string;
  readonly requireSameTenant?: boolean;
  readonly conditions: readonly PolicyCondition[];
}

export interface MatchedRuleTrace {
  readonly ruleId: string;
  readonly effect: PolicyEffect;
  readonly priority: number;
  readonly matched: boolean;
  readonly failureReason?: string;
}

export interface AccessDecision {
  readonly requestId: string;
  readonly allowed: boolean;
  readonly effect: PolicyEffect;
  readonly decidingRuleId?: string;
  readonly reason: string;
  readonly evaluatedAtMs: number;
  readonly traces: readonly MatchedRuleTrace[];
}

export interface AuditEntry {
  readonly entryId: string;
  readonly requestId: string;
  readonly subjectId: string;
  readonly tenantId: string;
  readonly action: string;
  readonly resourceType: string;
  readonly resourceId: string;
  readonly allowed: boolean;
  readonly decidingRuleId?: string;
  readonly reason: string;
  readonly timestampMs: number;
}

export interface AuditMetrics {
  readonly totalEvaluations: number;
  readonly allowedCount: number;
  readonly deniedCount: number;
  readonly deniedActions: Readonly<Record<string, number>>;
}

export class ScopeMatcher {
  static matchesPattern(patterns: readonly string[], target: string): boolean {
    return patterns.some((pattern) => ScopeMatcher.matchesSinglePattern(pattern, target));
  }

  static matchesSinglePattern(pattern: string, target: string): boolean {
    if (pattern === "*") {
      return true;
    }
    if (pattern.endsWith(":*")) {
      const prefix = pattern.slice(0, -1);
      return target.startsWith(prefix);
    }
    if (pattern.endsWith("/*")) {
      const prefix = pattern.slice(0, -1);
      return target.startsWith(prefix);
    }
    return pattern === target;
  }

  static matchesScopePrefix(scopePrefix: string | undefined, resourceScope: string): boolean {
    if (!scopePrefix || scopePrefix === "*") {
      return true;
    }
    if (scopePrefix.endsWith("/*")) {
      const base = scopePrefix.slice(0, -1);
      return resourceScope.startsWith(base);
    }
    return resourceScope === scopePrefix || resourceScope.startsWith(`${scopePrefix}/`);
  }

  static matchesRole(ruleRoles: readonly string[], subjectRoles: readonly string[]): boolean {
    if (ruleRoles.includes("*")) {
      return true;
    }
    const roleSet = new Set(subjectRoles);
    return ruleRoles.some((role) => roleSet.has(role));
  }
}

export class AttributeResolver {
  static resolve(request: AccessRequest, source: AttributeSource, key: string): AttributeValue | undefined {
    if (source === "subject") {
      return AttributeResolver.resolveFromSubject(request.subject, key);
    }
    if (source === "resource") {
      return AttributeResolver.resolveFromResource(request.resource, key);
    }
    return AttributeResolver.resolveFromEnvironment(request.environment, key);
  }

  private static resolveFromSubject(subject: SubjectPrincipal, key: string): AttributeValue | undefined {
    if (key === "id") return subject.id;
    if (key === "tenantId") return subject.tenantId;
    if (key === "roles") return subject.roles;
    return subject.attributes[key];
  }

  private static resolveFromResource(resource: ResourceTarget, key: string): AttributeValue | undefined {
    if (key === "id") return resource.id;
    if (key === "type") return resource.type;
    if (key === "tenantId") return resource.tenantId;
    if (key === "scopePath") return resource.scopePath;
    return resource.attributes[key];
  }

  private static resolveFromEnvironment(
    env: EvaluationEnvironment,
    key: string,
  ): AttributeValue | undefined {
    if (key === "timestampMs") return env.timestampMs;
    if (key === "ipAddress") return env.ipAddress;
    if (key === "region") return env.region;
    if (key === "mfaVerified") return env.mfaVerified;
    return env.attributes[key];
  }
}

type OperatorEvaluator = (
  actual: AttributeValue | undefined,
  expected: AttributeValue | undefined,
) => boolean;

const OPERATOR_TABLE: Readonly<Record<ConditionOperator, OperatorEvaluator>> = {
  exists: (actual) => actual !== undefined && actual !== null,
  eq: (actual, expected) => !Array.isArray(actual) && actual === expected,
  neq: (actual, expected) => !Array.isArray(actual) && actual !== expected,
  in: (actual, expected) => {
    if (!Array.isArray(expected) || actual === undefined || Array.isArray(actual)) {
      return false;
    }
    return expected.includes(actual);
  },
  not_in: (actual, expected) => {
    if (!Array.isArray(expected) || actual === undefined || Array.isArray(actual)) {
      return false;
    }
    return !expected.includes(actual);
  },
  gt: (actual, expected) =>
    typeof actual === "number" && typeof expected === "number" && actual > expected,
  gte: (actual, expected) =>
    typeof actual === "number" && typeof expected === "number" && actual >= expected,
  lt: (actual, expected) =>
    typeof actual === "number" && typeof expected === "number" && actual < expected,
  lte: (actual, expected) =>
    typeof actual === "number" && typeof expected === "number" && actual <= expected,
  contains: (actual, expected) => {
    if (Array.isArray(actual) && !Array.isArray(expected) && expected !== undefined) {
      return actual.includes(expected);
    }
    if (typeof actual === "string" && typeof expected === "string") {
      return actual.includes(expected);
    }
    return false;
  },
  starts_with: (actual, expected) =>
    typeof actual === "string" && typeof expected === "string" && actual.startsWith(expected),
};

export class ConditionEvaluator {
  evaluateAll(
    request: AccessRequest,
    conditions: readonly PolicyCondition[],
  ): { readonly passed: boolean; readonly failureReason?: string } {
    for (const condition of conditions) {
      const actual = AttributeResolver.resolve(request, condition.source, condition.attribute);
      const evaluator = OPERATOR_TABLE[condition.operator];
      if (!evaluator(actual, condition.expected)) {
        return {
          passed: false,
          failureReason: `Condition failed: ${condition.source}.${condition.attribute} ${condition.operator}`,
        };
      }
    }
    return { passed: true };
  }
}

export class PolicyStore {
  private readonly rules = new Map<string, PolicyRule>();

  addRule(rule: PolicyRule): void {
    if (!rule.id.trim()) {
      throw new Error("Policy rule id cannot be empty.");
    }
    if (rule.roles.length === 0 || rule.actions.length === 0 || rule.resourceTypes.length === 0) {
      throw new Error(`Policy rule "${rule.id}" must declare roles, actions, and resourceTypes.`);
    }
    this.rules.set(rule.id, rule);
  }

  addRules(rules: readonly PolicyRule[]): void {
    for (const rule of rules) {
      this.addRule(rule);
    }
  }

  removeRule(ruleId: string): boolean {
    return this.rules.delete(ruleId);
  }

  getRule(ruleId: string): PolicyRule | undefined {
    return this.rules.get(ruleId);
  }

  listSortedRules(): PolicyRule[] {
    return Array.from(this.rules.values()).sort((a, b) => {
      if (a.effect !== b.effect) {
        return a.effect === "deny" ? -1 : 1;
      }
      return b.priority - a.priority;
    });
  }
}

export class AuditTrailRecorder {
  private sequence = 0;
  private readonly entries: AuditEntry[] = [];

  record(request: AccessRequest, decision: AccessDecision): AuditEntry {
    this.sequence += 1;
    const entry: AuditEntry = {
      entryId: `audit_${this.sequence}`,
      requestId: request.requestId,
      subjectId: request.subject.id,
      tenantId: request.subject.tenantId,
      action: request.action,
      resourceType: request.resource.type,
      resourceId: request.resource.id,
      allowed: decision.allowed,
      decidingRuleId: decision.decidingRuleId,
      reason: decision.reason,
      timestampMs: decision.evaluatedAtMs,
    };
    this.entries.push(entry);
    return entry;
  }

  queryBySubject(subjectId: string): AuditEntry[] {
    return this.entries.filter((entry) => entry.subjectId === subjectId);
  }

  queryDenied(): AuditEntry[] {
    return this.entries.filter((entry) => !entry.allowed);
  }

  listAll(): readonly AuditEntry[] {
    return [...this.entries];
  }

  computeMetrics(): AuditMetrics {
    let allowedCount = 0;
    let deniedCount = 0;
    const deniedActions: Record<string, number> = {};

    for (const entry of this.entries) {
      if (entry.allowed) {
        allowedCount += 1;
      } else {
        deniedCount += 1;
        deniedActions[entry.action] = (deniedActions[entry.action] ?? 0) + 1;
      }
    }

    return {
      totalEvaluations: this.entries.length,
      allowedCount,
      deniedCount,
      deniedActions,
    };
  }
}

export class AccessControlEngine {
  private readonly conditionEvaluator = new ConditionEvaluator();

  constructor(
    private readonly policyStore: PolicyStore,
    private readonly auditRecorder: AuditTrailRecorder,
  ) {}

  evaluate(request: AccessRequest): AccessDecision {
    this.validateRequest(request);

    const traces: MatchedRuleTrace[] = [];
    const matchedAllows: PolicyRule[] = [];
    const matchedDenies: PolicyRule[] = [];

    for (const rule of this.policyStore.listSortedRules()) {
      const trace = this.evaluateRule(rule, request);
      if (!trace) {
        continue;
      }
      traces.push(trace);
      if (trace.matched) {
        if (rule.effect === "deny") {
          matchedDenies.push(rule);
        } else {
          matchedAllows.push(rule);
        }
      }
    }

    const decision = this.resolveDecision(request, matchedDenies, matchedAllows, traces);
    this.auditRecorder.record(request, decision);
    return decision;
  }

  evaluateBatch(requests: readonly AccessRequest[]): AccessDecision[] {
    return requests.map((req) => this.evaluate(req));
  }

  private validateRequest(request: AccessRequest): void {
    if (!request.requestId.trim() || !request.subject.id.trim() || !request.action.trim()) {
      throw new Error("AccessRequest requires non-empty requestId, subject.id, and action.");
    }
  }

  private evaluateRule(rule: PolicyRule, request: AccessRequest): MatchedRuleTrace | null {
    if (!ScopeMatcher.matchesRole(rule.roles, request.subject.roles)) {
      return null;
    }
    if (!ScopeMatcher.matchesPattern(rule.actions, request.action)) {
      return null;
    }
    if (!ScopeMatcher.matchesPattern(rule.resourceTypes, request.resource.type)) {
      return null;
    }
    if (!ScopeMatcher.matchesScopePrefix(rule.scopePrefix, request.resource.scopePath)) {
      return null;
    }

    if (rule.requireSameTenant && request.subject.tenantId !== request.resource.tenantId) {
      return {
        ruleId: rule.id,
        effect: rule.effect,
        priority: rule.priority,
        matched: false,
        failureReason: "Tenant isolation mismatch",
      };
    }

    const conditionOutcome = this.conditionEvaluator.evaluateAll(request, rule.conditions);
    return {
      ruleId: rule.id,
      effect: rule.effect,
      priority: rule.priority,
      matched: conditionOutcome.passed,
      failureReason: conditionOutcome.failureReason,
    };
  }

  private resolveDecision(
    request: AccessRequest,
    matchedDenies: readonly PolicyRule[],
    matchedAllows: readonly PolicyRule[],
    traces: readonly MatchedRuleTrace[],
  ): AccessDecision {
    if (matchedDenies.length > 0) {
      const topDeny = matchedDenies[0];
      return {
        requestId: request.requestId,
        allowed: false,
        effect: "deny",
        decidingRuleId: topDeny.id,
        reason: `Explicit deny by policy "${topDeny.id}": ${topDeny.description}`,
        evaluatedAtMs: request.environment.timestampMs,
        traces,
      };
    }

    if (matchedAllows.length > 0) {
      const topAllow = matchedAllows[0];
      return {
        requestId: request.requestId,
        allowed: true,
        effect: "allow",
        decidingRuleId: topAllow.id,
        reason: `Allowed by policy "${topAllow.id}": ${topAllow.description}`,
        evaluatedAtMs: request.environment.timestampMs,
        traces,
      };
    }

    return {
      requestId: request.requestId,
      allowed: false,
      effect: "deny",
      reason: "Implicit deny: no matching allow policy satisfied all conditions.",
      evaluatedAtMs: request.environment.timestampMs,
      traces,
    };
  }
}

export function formatDecisionSummary(decision: AccessDecision): string {
  const status = decision.allowed ? "ALLOW" : "DENY";
  const rulePart = decision.decidingRuleId ? ` [${decision.decidingRuleId}]` : "";
  return `${decision.requestId}: ${status}${rulePart} - ${decision.reason} (${decision.traces.length} candidate rules evaluated)`;
}
