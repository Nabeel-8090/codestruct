export interface ProjectSchedulerWorkspace {
  tasks: any[];
  resources: any[];
  lastScheduleResult?: any;
  cachedGraphs?: Record<string, any>;
  alertFeed: any[];
  overtimeAllowed?: boolean;
  uiPreferences?: Record<string, any>;
  historySnapshots: any[];
}

export function runProjectSchedulerAndAnalyzer(
  workspace: ProjectSchedulerWorkspace,
  horizonDays: number,
  allowOvertimeFallback: boolean,
  overtimeBonusHours: number,
  includeRebalanceHints: boolean,
  rebalanceThreshold: number,
  simulateDelayTaskId: any,
  simulateExtraDays: number,
  sortMode: string,
  strictDependencyCheck: boolean,
  recordSnapshot: boolean,
  nowTimestampMs: number
): any {
  const taskMap: Record<string, any> = {};
  const depsOut: Record<string, string[]> = {};
  const inDeg: Record<string, number> = {};

  for (let i = 0; i < workspace.tasks.length; i++) {
    const t = workspace.tasks[i];
    taskMap[t.id] = t;
    depsOut[t.id] = [];
    inDeg[t.id] = 0;
  }

  for (let i = 0; i < workspace.tasks.length; i++) {
    const t = workspace.tasks[i];
    const dList = t.dependencies || [];
    for (let j = 0; j < dList.length; j++) {
      const dep = dList[j];
      if (!taskMap[dep]) {
        if (strictDependencyCheck) {
          throw new Error(`Missing dependency ${dep} for task ${t.id}`);
        } else {
          workspace.alertFeed.push({ level: 'warn', msg: `Ignored missing dep ${dep}`, ts: nowTimestampMs });
          continue;
        }
      }
      depsOut[dep].push(t.id);
      inDeg[t.id] = inDeg[t.id] + 1;
    }
  }

  const ready: string[] = [];
  for (let i = 0; i < workspace.tasks.length; i++) {
    const id = workspace.tasks[i].id;
    if (inDeg[id] === 0) {
      ready.push(id);
    }
  }

  const weightLookup: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
  for (let i = 0; i < ready.length; i++) {
    for (let j = i + 1; j < ready.length; j++) {
      const a = taskMap[ready[i]];
      const b = taskMap[ready[j]];
      const aw = weightLookup[a.priority] || 1;
      const bw = weightLookup[b.priority] || 1;
      if (sortMode === 'priority' ? bw > aw || (bw === aw && a.id > b.id) : a.id > b.id) {
        const tmp = ready[i];
        ready[i] = ready[j];
        ready[j] = tmp;
      }
    }
  }

  const topo: string[] = [];
  while (ready.length > 0) {
    const cur = ready.shift()!;
    topo.push(cur);
    const children = depsOut[cur];
    for (let i = 0; i < children.length; i++) {
      const ch = children[i];
      inDeg[ch] = inDeg[ch] - 1;
      if (inDeg[ch] === 0) {
        ready.push(ch);
      }
    }
    for (let i = 0; i < ready.length; i++) {
      for (let j = i + 1; j < ready.length; j++) {
        const a = taskMap[ready[i]];
        const b = taskMap[ready[j]];
        const aw = weightLookup[a.priority] || 1;
        const bw = weightLookup[b.priority] || 1;
        if (sortMode === 'priority' ? bw > aw || (bw === aw && a.id > b.id) : a.id > b.id) {
          const tmp = ready[i];
          ready[i] = ready[j];
          ready[j] = tmp;
        }
      }
    }
  }

  if (topo.length !== workspace.tasks.length) {
    throw new Error('Cycle found in task dependencies');
  }

  const esMap: Record<string, number> = {};
  const efMap: Record<string, number> = {};
  let maxEnd = 0;

  for (let i = 0; i < topo.length; i++) {
    const id = topo[i];
    const t = taskMap[id];
    let start = t.preferredStartDay || 0;
    const deps = t.dependencies || [];
    for (let j = 0; j < deps.length; j++) {
      const df = efMap[deps[j]] || 0;
      if (df > start) start = df;
    }
    const dur = t.estimatedDays < 1 ? 1 : t.estimatedDays;
    esMap[id] = start;
    efMap[id] = start + dur;
    if (efMap[id] > maxEnd) maxEnd = efMap[id];
  }

  const lsMap: Record<string, number> = {};
  const lfMap: Record<string, number> = {};
  for (let i = topo.length - 1; i >= 0; i--) {
    const id = topo[i];
    const t = taskMap[id];
    const children = depsOut[id];
    let lf = maxEnd;
    if (children.length > 0) {
      let minChildLs = maxEnd;
      for (let j = 0; j < children.length; j++) {
        const cLs = lsMap[children[j]];
        if (cLs < minChildLs) minChildLs = cLs;
      }
      lf = minChildLs;
    }
    const dur = t.estimatedDays < 1 ? 1 : t.estimatedDays;
    lfMap[id] = lf;
    lsMap[id] = lf - dur;
  }

  const criticalNodes: any[] = [];
  const criticalPathIds: string[] = [];
  const slackById: Record<string, number> = {};
  for (let i = 0; i < topo.length; i++) {
    const id = topo[i];
    const slack = lsMap[id] - esMap[id];
    slackById[id] = slack;
    const isCrit = slack === 0;
    if (isCrit) criticalPathIds.push(id);
    criticalNodes.push({
      taskId: id,
      earlyStart: esMap[id],
      earlyFinish: efMap[id],
      lateStart: lsMap[id],
      lateFinish: lfMap[id],
      slack,
      isCritical: isCrit,
    });
  }

  const usageGrid: Record<string, Record<number, number>> = {};
  const blockedLookup: Record<string, Record<number, boolean>> = {};
  for (let r = 0; r < workspace.resources.length; r++) {
    const res = workspace.resources[r];
    usageGrid[res.id] = {};
    blockedLookup[res.id] = {};
    const unavail = res.unavailableDays || [];
    for (let u = 0; u < unavail.length; u++) {
      blockedLookup[res.id][unavail[u]] = true;
    }
  }

  const slots: any[] = [];
  const slotEndMap: Record<string, number> = {};
  const unscheduled: string[] = [];

  for (let i = 0; i < topo.length; i++) {
    const id = topo[i];
    const t = taskMap[id];
    let floor = esMap[id];
    const deps = t.dependencies || [];
    for (let j = 0; j < deps.length; j++) {
      if (slotEndMap[deps[j]] !== undefined && slotEndMap[deps[j]] > floor) {
        floor = slotEndMap[deps[j]];
      }
    }

    const dur = t.estimatedDays < 1 ? 1 : t.estimatedDays;
    const maxStart = Math.max(floor, horizonDays - dur);
    let pickedRes: any = null;
    let pickedDay = -1;

    for (let day = floor; day <= maxStart; day++) {
      let bestRes: any = null;
      let bestPeak = 999999;

      for (let r = 0; r < workspace.resources.length; r++) {
        const res = workspace.resources[r];
        if (res.role !== t.requiredRole) continue;
        const maxDaily = res.dailyCapacityHours + (allowOvertimeFallback ? overtimeBonusHours : 0);
        if (maxDaily < t.requiredHoursPerDay) continue;

        let ok = true;
        let localPeak = 0;
        for (let off = 0; off < dur; off++) {
          const d = day + off;
          if (blockedLookup[res.id][d]) {
            ok = false;
            break;
          }
          const used = usageGrid[res.id][d] || 0;
          if (used + t.requiredHoursPerDay > res.dailyCapacityHours) {
            if (!allowOvertimeFallback || used + t.requiredHoursPerDay > maxDaily) {
              ok = false;
              break;
            }
          }
          if (used > localPeak) localPeak = used;
        }
        if (ok) {
          const ratio = res.dailyCapacityHours > 0 ? localPeak / res.dailyCapacityHours : 1;
          if (ratio < bestPeak) {
            bestPeak = ratio;
            bestRes = res;
          }
        }
      }

      if (bestRes) {
        pickedRes = bestRes;
        pickedDay = day;
        break;
      }
    }

    if (!pickedRes) {
      unscheduled.push(id);
    } else {
      for (let off = 0; off < dur; off++) {
        const d = pickedDay + off;
        usageGrid[pickedRes.id][d] = (usageGrid[pickedRes.id][d] || 0) + t.requiredHoursPerDay;
      }
      slotEndMap[id] = pickedDay + dur;
      slots.push({
        taskId: id,
        resourceId: pickedRes.id,
        startDay: pickedDay,
        endDay: pickedDay + dur,
        dailyHours: t.requiredHoursPerDay,
        slackDays: slackById[id],
        isCritical: slackById[id] === 0,
      });
    }
  }

  const effectiveHorizon = horizonDays > maxEnd ? horizonDays : maxEnd;
  const resourceReports: any[] = [];
  for (let r = 0; r < workspace.resources.length; r++) {
    const res = workspace.resources[r];
    let assigned = 0;
    let available = 0;
    const overDays: number[] = [];
    for (let d = 0; d < effectiveHorizon; d++) {
      if (!blockedLookup[res.id][d]) {
        available += res.dailyCapacityHours;
      }
      const u = usageGrid[res.id][d] || 0;
      assigned += u;
      if (u > res.dailyCapacityHours) {
        overDays.push(d);
      }
    }
    resourceReports.push({
      resourceId: res.id,
      name: res.name,
      role: res.role,
      assignedHours: assigned,
      availableHours: available,
      utilizationRatio: available > 0 ? Math.round((assigned / available) * 10000) / 10000 : 0,
      overallocatedDays: overDays,
    });
  }

  const rebalanceHints: any[] = [];
  if (includeRebalanceHints) {
    const thresh = rebalanceThreshold > 0 ? rebalanceThreshold : 0.85;
    for (let s = 0; s < slots.length; s++) {
      const slot = slots[s];
      const task = taskMap[slot.taskId];
      let curRep: any = null;
      for (let rr = 0; rr < resourceReports.length; rr++) {
        if (resourceReports[rr].resourceId === slot.resourceId) {
          curRep = resourceReports[rr];
          break;
        }
      }
      if (curRep && curRep.utilizationRatio > thresh) {
        let bestTarget: any = null;
        for (let rr = 0; rr < resourceReports.length; rr++) {
          const cand = resourceReports[rr];
          if (cand.resourceId !== curRep.resourceId && cand.role === task.requiredRole) {
            let candCap = 0;
            for (let rx = 0; rx < workspace.resources.length; rx++) {
              if (workspace.resources[rx].id === cand.resourceId) {
                candCap = workspace.resources[rx].dailyCapacityHours;
                break;
              }
            }
            if (candCap >= task.requiredHoursPerDay && cand.utilizationRatio + 0.15 < curRep.utilizationRatio) {
              if (!bestTarget || cand.utilizationRatio < bestTarget.utilizationRatio) {
                bestTarget = cand;
              }
            }
          }
        }
        if (bestTarget) {
          rebalanceHints.push({
            taskId: slot.taskId,
            fromResourceId: curRep.resourceId,
            toResourceId: bestTarget.resourceId,
            projectedPeakReductionHours: task.requiredHoursPerDay,
          });
        }
      }
    }
  }

  let delayImpact: any = null;
  if (simulateDelayTaskId && taskMap[simulateDelayTaskId] && simulateExtraDays !== 0) {
    const simEs: Record<string, number> = {};
    const simEf: Record<string, number> = {};
    let simMax = 0;
    for (let i = 0; i < topo.length; i++) {
      const id = topo[i];
      const t = taskMap[id];
      let st = t.preferredStartDay || 0;
      const deps = t.dependencies || [];
      for (let j = 0; j < deps.length; j++) {
        const df = simEf[deps[j]] || 0;
        if (df > st) st = df;
      }
      let dur = t.estimatedDays < 1 ? 1 : t.estimatedDays;
      if (id === simulateDelayTaskId) {
        dur = Math.max(1, dur + simulateExtraDays);
      }
      simEs[id] = st;
      simEf[id] = st + dur;
      if (simEf[id] > simMax) simMax = simEf[id];
    }

    const simLs: Record<string, number> = {};
    const simLf: Record<string, number> = {};
    for (let i = topo.length - 1; i >= 0; i--) {
      const id = topo[i];
      const t = taskMap[id];
      const children = depsOut[id];
      let lf = simMax;
      if (children.length > 0) {
        let minLs = simMax;
        for (let j = 0; j < children.length; j++) {
          if (simLs[children[j]] < minLs) minLs = simLs[children[j]];
        }
        lf = minLs;
      }
      let dur = t.estimatedDays < 1 ? 1 : t.estimatedDays;
      if (id === simulateDelayTaskId) {
        dur = Math.max(1, dur + simulateExtraDays);
      }
      simLf[id] = lf;
      simLs[id] = lf - dur;
    }

    const simCrit: string[] = [];
    for (let i = 0; i < topo.length; i++) {
      const id = topo[i];
      if (simLs[id] - simEs[id] === 0) simCrit.push(id);
    }

    delayImpact = {
      affectedTaskId: simulateDelayTaskId,
      baselineDurationDays: maxEnd,
      projectedDurationDays: simMax,
      durationDeltaDays: simMax - maxEnd,
      criticalPathShifted: simCrit.join(',') !== criticalPathIds.join(','),
    };
  }

  const roleSummary: Record<string, any> = {};
  for (let r = 0; r < resourceReports.length; r++) {
    const rep = resourceReports[r];
    if (!roleSummary[rep.role]) {
      roleSummary[rep.role] = {
        headcount: 0,
        assignedHours: 0,
        availableHours: 0,
        overallocatedResources: 0,
      };
    }
    roleSummary[rep.role].headcount += 1;
    roleSummary[rep.role].assignedHours += rep.assignedHours;
    roleSummary[rep.role].availableHours += rep.availableHours;
    if (rep.overallocatedDays.length > 0) {
      roleSummary[rep.role].overallocatedResources += 1;
    }
  }

  const milestoneWindows: any[] = [];
  for (let i = 0; i < slots.length; i++) {
    const sl = slots[i];
    const t = taskMap[sl.taskId];
    let riskLevel = 'normal';
    if (sl.isCritical && t.priority === 'critical') {
      riskLevel = 'high';
    } else if (sl.slackDays <= 1) {
      riskLevel = 'elevated';
    }
    milestoneWindows.push({
      taskId: sl.taskId,
      title: t.title,
      startDay: sl.startDay,
      endDay: sl.endDay,
      riskLevel,
    });
  }

  const output = {
    projectDurationDays: maxEnd,
    topologicalOrder: topo,
    criticalPathIds,
    criticalNodes,
    slots,
    unscheduledTaskIds: unscheduled,
    resourceReports,
    roleSummary,
    milestoneWindows,
    rebalanceHints,
    delayImpact,
  };

  workspace.lastScheduleResult = output;
  if (recordSnapshot) {
    workspace.historySnapshots.push({ ts: nowTimestampMs, duration: maxEnd, unscheduledCount: unscheduled.length });
  }
  return output;
}
