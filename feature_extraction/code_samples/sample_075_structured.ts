export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export type TaskStatus = 'backlog' | 'scheduled' | 'in_progress' | 'blocked' | 'completed';

export type ResourceRole = 'frontend' | 'backend' | 'design' | 'qa' | 'devops';

export interface ProjectTask {
  readonly id: string;
  readonly title: string;
  readonly estimatedDays: number;
  readonly requiredRole: ResourceRole;
  readonly requiredHoursPerDay: number;
  readonly priority: TaskPriority;
  readonly dependencies: readonly string[];
  readonly status: TaskStatus;
  readonly preferredStartDay?: number;
}

export interface TeamResource {
  readonly id: string;
  readonly name: string;
  readonly role: ResourceRole;
  readonly dailyCapacityHours: number;
  readonly unavailableDays: readonly number[];
}

export interface CriticalPathNode {
  readonly taskId: string;
  readonly earlyStart: number;
  readonly earlyFinish: number;
  readonly lateStart: number;
  readonly lateFinish: number;
  readonly slack: number;
  readonly isCritical: boolean;
}

export interface ScheduledTaskSlot {
  readonly taskId: string;
  readonly resourceId: string;
  readonly startDay: number;
  readonly endDay: number;
  readonly dailyHours: number;
  readonly slackDays: number;
  readonly isCritical: boolean;
}

export interface ResourceUtilizationReport {
  readonly resourceId: string;
  readonly name: string;
  readonly role: ResourceRole;
  readonly assignedHours: number;
  readonly availableHours: number;
  readonly utilizationRatio: number;
  readonly overallocatedDays: readonly number[];
}

export interface RebalanceRecommendation {
  readonly taskId: string;
  readonly fromResourceId: string;
  readonly toResourceId: string;
  readonly projectedPeakReductionHours: number;
}

export interface ProjectScheduleResult {
  readonly projectDurationDays: number;
  readonly topologicalOrder: readonly string[];
  readonly criticalPathIds: readonly string[];
  readonly criticalNodes: readonly CriticalPathNode[];
  readonly slots: readonly ScheduledTaskSlot[];
  readonly unscheduledTaskIds: readonly string[];
  readonly resourceReports: readonly ResourceUtilizationReport[];
}

export interface DelayImpactReport {
  readonly affectedTaskId: string;
  readonly baselineDurationDays: number;
  readonly projectedDurationDays: number;
  readonly durationDeltaDays: number;
  readonly criticalPathShifted: boolean;
}

interface TaskGraph {
  readonly tasksById: ReadonlyMap<string, ProjectTask>;
  readonly dependents: ReadonlyMap<string, readonly string[]>;
  readonly inDegree: Map<string, number>;
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

function buildTaskGraph(tasks: readonly ProjectTask[]): TaskGraph {
  const tasksById = new Map<string, ProjectTask>();
  const dependentsMap = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const task of tasks) {
    tasksById.set(task.id, task);
    dependentsMap.set(task.id, []);
    inDegree.set(task.id, 0);
  }

  for (const task of tasks) {
    for (const depId of task.dependencies) {
      if (!tasksById.has(depId)) {
        throw new Error(`Task "${task.id}" references unknown dependency "${depId}"`);
      }
      dependentsMap.get(depId)!.push(task.id);
      inDegree.set(task.id, (inDegree.get(task.id) ?? 0) + 1);
    }
  }

  return { tasksById, dependents: dependentsMap, inDegree };
}

function computeTopologicalOrder(graph: TaskGraph): string[] {
  const inDegree = new Map(graph.inDegree);
  const queue: string[] = [];

  for (const [taskId, degree] of inDegree.entries()) {
    if (degree === 0) {
      queue.push(taskId);
    }
  }

  queue.sort((a, b) => compareTaskPriority(graph.tasksById.get(a)!, graph.tasksById.get(b)!));

  const order: string[] = [];
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    order.push(currentId);

    const nextIds = graph.dependents.get(currentId) ?? [];
    for (const nextId of nextIds) {
      const updated = (inDegree.get(nextId) ?? 0) - 1;
      inDegree.set(nextId, updated);
      if (updated === 0) {
        queue.push(nextId);
      }
    }
    queue.sort((a, b) => compareTaskPriority(graph.tasksById.get(a)!, graph.tasksById.get(b)!));
  }

  if (order.length !== graph.tasksById.size) {
    throw new Error('Cyclic dependency detected in project task graph');
  }

  return order;
}

function compareTaskPriority(a: ProjectTask, b: ProjectTask): number {
  const weightDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  if (weightDiff !== 0) {
    return weightDiff;
  }
  return a.id.localeCompare(b.id);
}

function computeCriticalPathNodes(
  graph: TaskGraph,
  topoOrder: readonly string[]
): { nodes: CriticalPathNode[]; projectDurationDays: number } {
  const earlyStart = new Map<string, number>();
  const earlyFinish = new Map<string, number>();

  for (const taskId of topoOrder) {
    const task = graph.tasksById.get(taskId)!;
    let earliest = task.preferredStartDay ?? 0;

    for (const depId of task.dependencies) {
      const depFinish = earlyFinish.get(depId) ?? 0;
      if (depFinish > earliest) {
        earliest = depFinish;
      }
    }

    const duration = Math.max(1, task.estimatedDays);
    earlyStart.set(taskId, earliest);
    earlyFinish.set(taskId, earliest + duration);
  }

  let projectDurationDays = 0;
  for (const finish of earlyFinish.values()) {
    if (finish > projectDurationDays) {
      projectDurationDays = finish;
    }
  }

  const lateStart = new Map<string, number>();
  const lateFinish = new Map<string, number>();
  const reversed = [...topoOrder].reverse();

  for (const taskId of reversed) {
    const task = graph.tasksById.get(taskId)!;
    const children = graph.dependents.get(taskId) ?? [];
    let latest = projectDurationDays;

    if (children.length > 0) {
      latest = Math.min(...children.map((childId) => lateStart.get(childId) ?? projectDurationDays));
    }

    const duration = Math.max(1, task.estimatedDays);
    lateFinish.set(taskId, latest);
    lateStart.set(taskId, latest - duration);
  }

  const nodes: CriticalPathNode[] = topoOrder.map((taskId) => {
    const es = earlyStart.get(taskId) ?? 0;
    const ef = earlyFinish.get(taskId) ?? 0;
    const ls = lateStart.get(taskId) ?? 0;
    const lf = lateFinish.get(taskId) ?? 0;
    const slack = ls - es;
    return {
      taskId,
      earlyStart: es,
      earlyFinish: ef,
      lateStart: ls,
      lateFinish: lf,
      slack,
      isCritical: slack === 0,
    };
  });

  return { nodes, projectDurationDays };
}

class ResourceCapacityLedger {
  private readonly hoursByResourceDay = new Map<string, Map<number, number>>();
  private readonly unavailableByResource = new Map<string, ReadonlySet<number>>();

  constructor(private readonly resources: readonly TeamResource[]) {
    for (const resource of resources) {
      this.hoursByResourceDay.set(resource.id, new Map<number, number>());
      this.unavailableByResource.set(resource.id, new Set(resource.unavailableDays));
    }
  }

  public canFitTask(
    resource: TeamResource,
    startDay: number,
    durationDays: number,
    hoursPerDay: number
  ): boolean {
    const blocked = this.unavailableByResource.get(resource.id)!;
    const dayMap = this.hoursByResourceDay.get(resource.id)!;

    for (let offset = 0; offset < durationDays; offset++) {
      const day = startDay + offset;
      if (blocked.has(day)) {
        return false;
      }
      const used = dayMap.get(day) ?? 0;
      if (used + hoursPerDay > resource.dailyCapacityHours) {
        return false;
      }
    }
    return true;
  }

  public allocateTask(
    resourceId: string,
    startDay: number,
    durationDays: number,
    hoursPerDay: number
  ): void {
    const dayMap = this.hoursByResourceDay.get(resourceId);
    if (!dayMap) {
      return;
    }
    for (let offset = 0; offset < durationDays; offset++) {
      const day = startDay + offset;
      dayMap.set(day, (dayMap.get(day) ?? 0) + hoursPerDay);
    }
  }

  public getPeakLoadRatio(resource: TeamResource, startDay: number, durationDays: number): number {
    const dayMap = this.hoursByResourceDay.get(resource.id)!;
    let peak = 0;
    for (let offset = 0; offset < durationDays; offset++) {
      const used = dayMap.get(startDay + offset) ?? 0;
      if (used > peak) {
        peak = used;
      }
    }
    return resource.dailyCapacityHours > 0 ? peak / resource.dailyCapacityHours : 1;
  }

  public getDayUsage(resourceId: string, day: number): number {
    return this.hoursByResourceDay.get(resourceId)?.get(day) ?? 0;
  }

  public buildReports(horizonDays: number): ResourceUtilizationReport[] {
    const windowDays = Math.max(1, horizonDays);
    return this.resources.map((resource) => {
      const dayMap = this.hoursByResourceDay.get(resource.id)!;
      const blocked = this.unavailableByResource.get(resource.id)!;
      let assignedHours = 0;
      let availableHours = 0;
      const overallocatedDays: number[] = [];

      for (let day = 0; day < windowDays; day++) {
        if (!blocked.has(day)) {
          availableHours += resource.dailyCapacityHours;
        }
        const used = dayMap.get(day) ?? 0;
        assignedHours += used;
        if (used > resource.dailyCapacityHours) {
          overallocatedDays.push(day);
        }
      }

      const utilizationRatio =
        availableHours > 0 ? Number((assignedHours / availableHours).toFixed(4)) : 0;

      return {
        resourceId: resource.id,
        name: resource.name,
        role: resource.role,
        assignedHours,
        availableHours,
        utilizationRatio,
        overallocatedDays,
      };
    });
  }
}

export class ProjectSchedulerEngine {
  private readonly tasks = new Map<string, ProjectTask>();
  private readonly resources = new Map<string, TeamResource>();

  public addTask(task: ProjectTask): void {
    this.tasks.set(task.id, { ...task, dependencies: [...task.dependencies] });
  }

  public addResource(resource: TeamResource): void {
    this.resources.set(resource.id, {
      ...resource,
      unavailableDays: [...resource.unavailableDays],
    });
  }

  public generateSchedule(horizonDays: number): ProjectScheduleResult {
    const taskList = Array.from(this.tasks.values());
    const resourceList = Array.from(this.resources.values());

    const graph = buildTaskGraph(taskList);
    const topologicalOrder = computeTopologicalOrder(graph);
    const { nodes, projectDurationDays } = computeCriticalPathNodes(graph, topologicalOrder);
    const nodeById = new Map(nodes.map((node) => [node.taskId, node]));

    const ledger = new ResourceCapacityLedger(resourceList);
    const slots: ScheduledTaskSlot[] = [];
    const slotEndByTask = new Map<string, number>();
    const unscheduledTaskIds: string[] = [];

    for (const taskId of topologicalOrder) {
      const task = graph.tasksById.get(taskId)!;
      const cpmNode = nodeById.get(taskId)!;
      const earliestDependencyEnd = this.resolveDependencyFloor(task, cpmNode.earlyStart, slotEndByTask);

      const assignment = this.findBalancedAssignment(
        task,
        earliestDependencyEnd,
        cpmNode.slack,
        horizonDays,
        resourceList,
        ledger
      );

      if (!assignment) {
        unscheduledTaskIds.push(taskId);
        continue;
      }

      const duration = Math.max(1, task.estimatedDays);
      ledger.allocateTask(assignment.resource.id, assignment.startDay, duration, task.requiredHoursPerDay);
      const endDay = assignment.startDay + duration;
      slotEndByTask.set(taskId, endDay);

      slots.push({
        taskId,
        resourceId: assignment.resource.id,
        startDay: assignment.startDay,
        endDay,
        dailyHours: task.requiredHoursPerDay,
        slackDays: cpmNode.slack,
        isCritical: cpmNode.isCritical,
      });
    }

    const criticalPathIds = nodes.filter((n) => n.isCritical).map((n) => n.taskId);
    const effectiveHorizon = Math.max(horizonDays, projectDurationDays);
    const resourceReports = ledger.buildReports(effectiveHorizon);

    return {
      projectDurationDays,
      topologicalOrder,
      criticalPathIds,
      criticalNodes: nodes,
      slots,
      unscheduledTaskIds,
      resourceReports,
    };
  }

  public recommendLoadRebalance(schedule: ProjectScheduleResult): RebalanceRecommendation[] {
    const reportById = new Map(schedule.resourceReports.map((r) => [r.resourceId, r]));
    const recommendations: RebalanceRecommendation[] = [];

    for (const slot of schedule.slots) {
      const currentReport = reportById.get(slot.resourceId);
      const task = this.tasks.get(slot.taskId);
      if (!currentReport || !task || currentReport.utilizationRatio <= 0.85) {
        continue;
      }

      const candidate = this.findLowerLoadPeer(task, currentReport, schedule.resourceReports);
      if (!candidate) {
        continue;
      }

      recommendations.push({
        taskId: slot.taskId,
        fromResourceId: currentReport.resourceId,
        toResourceId: candidate.resourceId,
        projectedPeakReductionHours: task.requiredHoursPerDay,
      });
    }

    return recommendations;
  }

  public simulateTaskDelay(
    taskId: string,
    extraDays: number,
    horizonDays: number
  ): DelayImpactReport {
    const baseline = this.generateSchedule(horizonDays);
    const original = this.tasks.get(taskId);
    if (!original) {
      throw new Error(`Cannot simulate delay for unknown task "${taskId}"`);
    }

    const adjustedTask: ProjectTask = {
      ...original,
      estimatedDays: Math.max(1, original.estimatedDays + extraDays),
    };
    this.tasks.set(taskId, adjustedTask);

    try {
      const projected = this.generateSchedule(horizonDays + Math.max(0, extraDays));
      const baselineKey = baseline.criticalPathIds.join(',');
      const projectedKey = projected.criticalPathIds.join(',');
      return {
        affectedTaskId: taskId,
        baselineDurationDays: baseline.projectDurationDays,
        projectedDurationDays: projected.projectDurationDays,
        durationDeltaDays: projected.projectDurationDays - baseline.projectDurationDays,
        criticalPathShifted: baselineKey !== projectedKey,
      };
    } finally {
      this.tasks.set(taskId, original);
    }
  }

  private resolveDependencyFloor(
    task: ProjectTask,
    earlyStart: number,
    slotEndByTask: ReadonlyMap<string, number>
  ): number {
    let floor = earlyStart;
    for (const depId of task.dependencies) {
      const scheduledEnd = slotEndByTask.get(depId);
      if (scheduledEnd !== undefined && scheduledEnd > floor) {
        floor = scheduledEnd;
      }
    }
    return floor;
  }

  private findBalancedAssignment(
    task: ProjectTask,
    startFloor: number,
    slackDays: number,
    horizonDays: number,
    resources: readonly TeamResource[],
    ledger: ResourceCapacityLedger
  ): { resource: TeamResource; startDay: number } | null {
    const eligible = resources.filter(
      (r) => r.role === task.requiredRole && r.dailyCapacityHours >= task.requiredHoursPerDay
    );
    if (eligible.length === 0) {
      return null;
    }

    const duration = Math.max(1, task.estimatedDays);
    const maxStart = Math.max(startFloor, horizonDays - duration);

    for (let day = startFloor; day <= maxStart; day++) {
      const fitting = eligible.filter((res) =>
        ledger.canFitTask(res, day, duration, task.requiredHoursPerDay)
      );
      if (fitting.length === 0) {
        continue;
      }
      fitting.sort(
        (a, b) => ledger.getPeakLoadRatio(a, day, duration) - ledger.getPeakLoadRatio(b, day, duration)
      );
      if (day <= startFloor + slackDays || task.priority === 'critical' || fitting.length > 0) {
        return { resource: fitting[0], startDay: day };
      }
    }

    return null;
  }

  private findLowerLoadPeer(
    task: ProjectTask,
    currentReport: ResourceUtilizationReport,
    reports: readonly ResourceUtilizationReport[]
  ): ResourceUtilizationReport | undefined {
    const peers = reports.filter((r) => {
      if (r.resourceId === currentReport.resourceId || r.role !== task.requiredRole) {
        return false;
      }
      const resource = this.resources.get(r.resourceId);
      if (!resource || resource.dailyCapacityHours < task.requiredHoursPerDay) {
        return false;
      }
      return r.utilizationRatio + 0.15 < currentReport.utilizationRatio;
    });

    if (peers.length === 0) {
      return undefined;
    }
    peers.sort((a, b) => a.utilizationRatio - b.utilizationRatio);
    return peers[0];
  }
}
