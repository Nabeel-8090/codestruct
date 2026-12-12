const PRIORITY_RANK = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1
};

function normalizeTask(raw) {
  if (!raw || !raw.id) {
    throw new Error('Every task requires a non-empty id');
  }
  const storyPoints = Math.max(0, Number(raw.storyPoints ?? 1));
  const estimatedDays = Math.max(0.5, Number(raw.estimatedDays ?? Math.max(1, storyPoints)));
  const priority = PRIORITY_RANK[raw.priority] ? raw.priority : 'medium';
  return {
    id: String(raw.id),
    title: String(raw.title || raw.id),
    storyPoints,
    estimatedDays,
    priority,
    priorityScore: PRIORITY_RANK[priority],
    assignee: raw.assignee ? String(raw.assignee) : null,
    dependsOn: Array.isArray(raw.dependsOn) ? Array.from(new Set(raw.dependsOn.map(String))) : []
  };
}

class TaskGraph {
  constructor(tasks) {
    this.tasks = new Map();
    this.deps = new Map();
    this.dependents = new Map();
    this.missingDependencies = [];

    for (const raw of tasks) {
      const task = normalizeTask(raw);
      this.tasks.set(task.id, task);
      this.deps.set(task.id, new Set());
      this.dependents.set(task.id, new Set());
    }

    for (const task of this.tasks.values()) {
      for (const depId of task.dependsOn) {
        if (!this.tasks.has(depId)) {
          this.missingDependencies.push({ taskId: task.id, missingId: depId });
          continue;
        }
        if (depId === task.id) {
          this.missingDependencies.push({ taskId: task.id, missingId: depId, selfLoop: true });
          continue;
        }
        this.deps.get(task.id).add(depId);
        this.dependents.get(depId).add(task.id);
      }
    }
  }

  removeEdge(fromDepId, toTaskId) {
    if (this.deps.has(toTaskId)) {
      this.deps.get(toTaskId).delete(fromDepId);
    }
    if (this.dependents.has(fromDepId)) {
      this.dependents.get(fromDepId).delete(toTaskId);
    }
  }

  findCycle() {
    const state = new Map();
    const stack = [];
    const indexByNode = new Map();

    const visit = (nodeId) => {
      state.set(nodeId, 'visiting');
      indexByNode.set(nodeId, stack.length);
      stack.push(nodeId);

      for (const nextId of this.dependents.get(nodeId) || []) {
        const nextState = state.get(nextId);
        if (nextState === 'visiting') {
          const startIdx = indexByNode.get(nextId);
          return stack.slice(startIdx).concat(nextId);
        }
        if (!nextState) {
          const found = visit(nextId);
          if (found) return found;
        }
      }

      stack.pop();
      indexByNode.delete(nodeId);
      state.set(nodeId, 'visited');
      return null;
    };

    for (const id of this.tasks.keys()) {
      if (!state.has(id)) {
        const cycle = visit(id);
        if (cycle) return cycle;
      }
    }
    return null;
  }

  resolveCycles(strategy = 'lowest-priority') {
    const brokenEdges = [];
    let cycle = this.findCycle();
    while (cycle) {
      const edgeToCut = this.selectEdgeToBreak(cycle, strategy);
      this.removeEdge(edgeToCut.from, edgeToCut.to);
      brokenEdges.push({ ...edgeToCut, cycle });
      cycle = this.findCycle();
    }
    return brokenEdges;
  }

  selectEdgeToBreak(cycle, strategy) {
    let chosen = { from: cycle[0], to: cycle[1] };
    let bestScore = Infinity;

    for (let i = 0; i < cycle.length - 1; i++) {
      const fromId = cycle[i];
      const toId = cycle[i + 1];
      const targetTask = this.tasks.get(toId);
      const score = strategy === 'lowest-points'
        ? targetTask.storyPoints
        : targetTask.priorityScore * 100 + targetTask.storyPoints;
      if (score < bestScore) {
        bestScore = score;
        chosen = { from: fromId, to: toId };
      }
    }
    return chosen;
  }

  topologicalSort() {
    const inDegree = new Map();
    const ready = [];

    for (const [id, depSet] of this.deps.entries()) {
      inDegree.set(id, depSet.size);
      if (depSet.size === 0) {
        ready.push(this.tasks.get(id));
      }
    }

    const sortReady = () => {
      ready.sort((a, b) => {
        if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
        return a.id.localeCompare(b.id);
      });
    };

    sortReady();
    const order = [];
    while (ready.length > 0) {
      const current = ready.shift();
      order.push(current.id);
      for (const nextId of this.dependents.get(current.id)) {
        const updated = inDegree.get(nextId) - 1;
        inDegree.set(nextId, updated);
        if (updated === 0) {
          ready.push(this.tasks.get(nextId));
          sortReady();
        }
      }
    }

    return order;
  }
}

function computeCriticalPath(graph, topoOrder) {
  const earliestStart = new Map();
  const earliestFinish = new Map();

  for (const id of topoOrder) {
    const task = graph.tasks.get(id);
    let maxPredFinish = 0;
    for (const depId of graph.deps.get(id)) {
      maxPredFinish = Math.max(maxPredFinish, earliestFinish.get(depId) || 0);
    }
    earliestStart.set(id, maxPredFinish);
    earliestFinish.set(id, maxPredFinish + task.estimatedDays);
  }

  let totalDuration = 0;
  for (const finish of earliestFinish.values()) {
    totalDuration = Math.max(totalDuration, finish);
  }

  const latestStart = new Map();
  const latestFinish = new Map();
  for (let i = topoOrder.length - 1; i >= 0; i--) {
    const id = topoOrder[i];
    const task = graph.tasks.get(id);
    let minSuccStart = totalDuration;
    for (const succId of graph.dependents.get(id)) {
      minSuccStart = Math.min(minSuccStart, latestStart.get(succId));
    }
    latestFinish.set(id, minSuccStart);
    latestStart.set(id, minSuccStart - task.estimatedDays);
  }

  const scheduleMetrics = {};
  const criticalTaskIds = [];
  for (const id of topoOrder) {
    const slack = Number((latestStart.get(id) - earliestStart.get(id)).toFixed(4));
    const isCritical = Math.abs(slack) < 1e-6;
    if (isCritical) criticalTaskIds.push(id);
    scheduleMetrics[id] = {
      earliestStart: earliestStart.get(id),
      earliestFinish: earliestFinish.get(id),
      latestStart: latestStart.get(id),
      latestFinish: latestFinish.get(id),
      slack,
      isCritical
    };
  }

  return { totalDuration, criticalTaskIds, scheduleMetrics };
}

function allocateSprints(graph, topoOrder, options) {
  const sprintCapacity = Math.max(1, Number(options.sprintCapacity || 20));
  const maxPerAssignee = options.maxPointsPerAssignee
    ? Math.max(1, Number(options.maxPointsPerAssignee))
    : Infinity;
  const maxSprints = Math.max(1, Number(options.maxSprints || 12));

  const sprints = [];
  const taskSprintIndex = new Map();
  const unscheduled = [];

  const ensureSprint = (index) => {
    while (sprints.length <= index) {
      sprints.push({
        sprintNumber: sprints.length + 1,
        capacityPoints: sprintCapacity,
        usedPoints: 0,
        assigneePoints: new Map(),
        tasks: []
      });
    }
    return sprints[index];
  };

  for (const id of topoOrder) {
    const task = graph.tasks.get(id);
    if (task.storyPoints > sprintCapacity) {
      unscheduled.push({ id, reason: 'exceeds_sprint_capacity', storyPoints: task.storyPoints });
      continue;
    }

    let minSprint = 0;
    let blockedByUnscheduled = false;
    for (const depId of graph.deps.get(id)) {
      if (!taskSprintIndex.has(depId)) {
        blockedByUnscheduled = true;
        break;
      }
      minSprint = Math.max(minSprint, taskSprintIndex.get(depId) + 1);
    }

    if (blockedByUnscheduled) {
      unscheduled.push({ id, reason: 'dependency_unscheduled' });
      continue;
    }

    let placed = false;
    for (let idx = minSprint; idx < maxSprints; idx++) {
      const sprint = ensureSprint(idx);
      const assigneeUsed = task.assignee ? (sprint.assigneePoints.get(task.assignee) || 0) : 0;
      const fitsSprint = sprint.usedPoints + task.storyPoints <= sprint.capacityPoints;
      const fitsAssignee = !task.assignee || assigneeUsed + task.storyPoints <= maxPerAssignee;

      if (fitsSprint && fitsAssignee) {
        sprint.tasks.push(task);
        sprint.usedPoints += task.storyPoints;
        if (task.assignee) {
          sprint.assigneePoints.set(task.assignee, assigneeUsed + task.storyPoints);
        }
        taskSprintIndex.set(id, idx);
        placed = true;
        break;
      }
    }

    if (!placed) {
      unscheduled.push({ id, reason: 'capacity_exhausted' });
    }
  }

  return {
    sprints: sprints
      .filter((s) => s.tasks.length > 0)
      .map((s) => ({
        sprintNumber: s.sprintNumber,
        capacityPoints: s.capacityPoints,
        usedPoints: s.usedPoints,
        utilization: Number((s.usedPoints / s.capacityPoints).toFixed(3)),
        tasks: s.tasks.map((t) => t.id)
      })),
    unscheduled
  };
}

export class SprintPlanner {
  constructor(options = {}) {
    this.options = {
      sprintCapacity: 20,
      maxSprints: 12,
      cycleStrategy: 'lowest-priority',
      allowCycleResolution: true,
      ...options
    };
  }

  plan(rawTasks) {
    const graph = new TaskGraph(rawTasks || []);
    let brokenEdges = [];

    if (this.options.allowCycleResolution) {
      brokenEdges = graph.resolveCycles(this.options.cycleStrategy);
    } else {
      const cycle = graph.findCycle();
      if (cycle) {
        throw new Error(`Dependency cycle detected: ${cycle.join(' -> ')}`);
      }
    }

    const topoOrder = graph.topologicalSort();
    const criticalPath = computeCriticalPath(graph, topoOrder);
    const allocation = allocateSprints(graph, topoOrder, this.options);

    return {
      topologicalOrder: topoOrder,
      brokenCycleEdges: brokenEdges,
      missingDependencies: graph.missingDependencies,
      criticalPath,
      sprints: allocation.sprints,
      unscheduled: allocation.unscheduled
    };
  }
}
