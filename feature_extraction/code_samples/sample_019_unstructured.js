export function buildSprintScheduleAndResolveCycles(rawItems, capPoints, maxSprintCount, assigneeCap, cycleMode, breakCycles, includeDetails) {
  const rankMap = { critical: 4, high: 3, medium: 2, low: 1 };
  const cap = capPoints && capPoints > 0 ? Number(capPoints) : 20;
  const limitSprints = maxSprintCount && maxSprintCount > 0 ? Number(maxSprintCount) : 12;
  const devCap = assigneeCap && assigneeCap > 0 ? Number(assigneeCap) : Infinity;

  const taskById = {};
  const depsById = {};
  const revById = {};
  const missingList = [];
  const allIds = [];

  if (!Array.isArray(rawItems)) {
    return { topologicalOrder: [], brokenCycleEdges: [], missingDependencies: [], criticalPath: { totalDuration: 0, criticalTaskIds: [], scheduleMetrics: {} }, sprints: [], unscheduled: [] };
  }

  for (let i = 0; i < rawItems.length; i++) {
    const it = rawItems[i];
    if (!it || !it.id) {
      throw new Error('Invalid task item at index ' + i);
    }
    const id = String(it.id);
    const sp = Math.max(0, Number(it.storyPoints !== undefined ? it.storyPoints : 1));
    const ed = Math.max(0.5, Number(it.estimatedDays !== undefined ? it.estimatedDays : (sp > 1 ? sp : 1)));
    const pr = rankMap[it.priority] ? it.priority : 'medium';
    const uniqDeps = [];
    if (Array.isArray(it.dependsOn)) {
      for (let j = 0; j < it.dependsOn.length; j++) {
        const dId = String(it.dependsOn[j]);
        if (uniqDeps.indexOf(dId) === -1) uniqDeps.push(dId);
      }
    }
    taskById[id] = {
      id,
      title: it.title ? String(it.title) : id,
      storyPoints: sp,
      estimatedDays: ed,
      priority: pr,
      priorityScore: rankMap[pr],
      assignee: it.assignee ? String(it.assignee) : null,
      dependsOn: uniqDeps
    };
    depsById[id] = [];
    revById[id] = [];
    allIds.push(id);
  }

  for (let i = 0; i < allIds.length; i++) {
    const id = allIds[i];
    const t = taskById[id];
    for (let j = 0; j < t.dependsOn.length; j++) {
      const dep = t.dependsOn[j];
      if (!taskById[dep]) {
        missingList.push({ taskId: id, missingId: dep });
      } else if (dep === id) {
        missingList.push({ taskId: id, missingId: dep, selfLoop: true });
      } else {
        depsById[id].push(dep);
        revById[dep].push(id);
      }
    }
  }

  const cutEdges = [];
  let searching = true;
  while (searching) {
    const colors = {};
    const path = [];
    let foundCycle = null;

    const dfs = function (curr) {
      colors[curr] = 1;
      path.push(curr);
      const outs = revById[curr] || [];
      for (let k = 0; k < outs.length; k++) {
        const nxt = outs[k];
        if (colors[nxt] === 1) {
          const idx = path.indexOf(nxt);
          foundCycle = path.slice(idx).concat([nxt]);
          return true;
        } else if (!colors[nxt]) {
          if (dfs(nxt)) return true;
        }
      }
      path.pop();
      colors[curr] = 2;
      return false;
    };

    for (let i = 0; i < allIds.length; i++) {
      const node = allIds[i];
      if (!colors[node]) {
        if (dfs(node)) break;
      }
    }

    if (!foundCycle) {
      searching = false;
    } else {
      if (breakCycles === false) {
        throw new Error('Cycle found: ' + foundCycle.join(' -> '));
      }
      let bestFrom = foundCycle[0];
      let bestTo = foundCycle[1];
      let lowestMetric = Infinity;
      for (let c = 0; c < foundCycle.length - 1; c++) {
        const u = foundCycle[c];
        const v = foundCycle[c + 1];
        const vTask = taskById[v];
        const metric = cycleMode === 'lowest-points' ? vTask.storyPoints : (vTask.priorityScore * 100 + vTask.storyPoints);
        if (metric < lowestMetric) {
          lowestMetric = metric;
          bestFrom = u;
          bestTo = v;
        }
      }
      const dIdx = depsById[bestTo].indexOf(bestFrom);
      if (dIdx !== -1) depsById[bestTo].splice(dIdx, 1);
      const rIdx = revById[bestFrom].indexOf(bestTo);
      if (rIdx !== -1) revById[bestFrom].splice(rIdx, 1);
      cutEdges.push({ from: bestFrom, to: bestTo, cycle: foundCycle });
    }
  }

  const inDeg = {};
  const q = [];
  for (let i = 0; i < allIds.length; i++) {
    const id = allIds[i];
    inDeg[id] = depsById[id].length;
    if (inDeg[id] === 0) q.push(taskById[id]);
  }
  q.sort((a, b) => (b.priorityScore !== a.priorityScore ? b.priorityScore - a.priorityScore : a.id.localeCompare(b.id)));

  const topo = [];
  while (q.length > 0) {
    const cur = q.shift();
    topo.push(cur.id);
    const children = revById[cur.id];
    for (let i = 0; i < children.length; i++) {
      const ch = children[i];
      inDeg[ch] -= 1;
      if (inDeg[ch] === 0) {
        q.push(taskById[ch]);
        q.sort((a, b) => (b.priorityScore !== a.priorityScore ? b.priorityScore - a.priorityScore : a.id.localeCompare(b.id)));
      }
    }
  }

  const es = {};
  const ef = {};
  let maxDur = 0;
  for (let i = 0; i < topo.length; i++) {
    const id = topo[i];
    let pFinish = 0;
    for (let j = 0; j < depsById[id].length; j++) {
      const d = depsById[id][j];
      if ((ef[d] || 0) > pFinish) pFinish = ef[d] || 0;
    }
    es[id] = pFinish;
    ef[id] = pFinish + taskById[id].estimatedDays;
    if (ef[id] > maxDur) maxDur = ef[id];
  }

  const ls = {};
  const lf = {};
  for (let i = topo.length - 1; i >= 0; i--) {
    const id = topo[i];
    let sStart = maxDur;
    for (let j = 0; j < revById[id].length; j++) {
      const s = revById[id][j];
      if (ls[s] < sStart) sStart = ls[s];
    }
    lf[id] = sStart;
    ls[id] = sStart - taskById[id].estimatedDays;
  }

  const metrics = {};
  const critIds = [];
  for (let i = 0; i < topo.length; i++) {
    const id = topo[i];
    const sl = Number((ls[id] - es[id]).toFixed(4));
    const crit = Math.abs(sl) < 1e-6;
    if (crit) critIds.push(id);
    if (includeDetails !== false) {
      metrics[id] = {
        earliestStart: es[id],
        earliestFinish: ef[id],
        latestStart: ls[id],
        latestFinish: lf[id],
        slack: sl,
        isCritical: crit
      };
    }
  }

  const buckets = [];
  const placedAt = {};
  const dropped = [];
  for (let i = 0; i < topo.length; i++) {
    const id = topo[i];
    const t = taskById[id];
    if (t.storyPoints > cap) {
      dropped.push({ id, reason: 'exceeds_sprint_capacity', storyPoints: t.storyPoints });
      continue;
    }
    let earliestIdx = 0;
    let depMissing = false;
    for (let j = 0; j < depsById[id].length; j++) {
      const depId = depsById[id][j];
      if (placedAt[depId] === undefined) {
        depMissing = true;
        break;
      }
      if (placedAt[depId] + 1 > earliestIdx) earliestIdx = placedAt[depId] + 1;
    }
    if (depMissing) {
      dropped.push({ id, reason: 'dependency_unscheduled' });
      continue;
    }
    let ok = false;
    for (let s = earliestIdx; s < limitSprints; s++) {
      while (buckets.length <= s) {
        buckets.push({ sprintNumber: buckets.length + 1, capacityPoints: cap, usedPoints: 0, devLoad: {}, tasks: [] });
      }
      const b = buckets[s];
      const dUsed = t.assignee ? (b.devLoad[t.assignee] || 0) : 0;
      if (b.usedPoints + t.storyPoints <= cap && (!t.assignee || dUsed + t.storyPoints <= devCap)) {
        b.tasks.push(id);
        b.usedPoints += t.storyPoints;
        if (t.assignee) b.devLoad[t.assignee] = dUsed + t.storyPoints;
        placedAt[id] = s;
        ok = true;
        break;
      }
    }
    if (!ok) {
      dropped.push({ id, reason: 'capacity_exhausted' });
    }
  }

  const finalSprints = [];
  for (let i = 0; i < buckets.length; i++) {
    if (buckets[i].tasks.length > 0) {
      finalSprints.push({
        sprintNumber: buckets[i].sprintNumber,
        capacityPoints: buckets[i].capacityPoints,
        usedPoints: buckets[i].usedPoints,
        utilization: Number((buckets[i].usedPoints / buckets[i].capacityPoints).toFixed(3)),
        tasks: buckets[i].tasks
      });
    }
  }

  return {
    topologicalOrder: topo,
    brokenCycleEdges: cutEdges,
    missingDependencies: missingList,
    criticalPath: { totalDuration: maxDur, criticalTaskIds: critIds, scheduleMetrics: metrics },
    sprints: finalSprints,
    unscheduled: dropped
  };
}
