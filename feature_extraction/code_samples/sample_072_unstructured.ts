export interface FileHistoryState {
  versionsByFile: Record<string, any[]>;
  auditTrail: any[];
  lastPrunedAt?: number;
  totalReclaimed?: number;
  metadataCache?: Record<string, any>;
}

export function manageFileVersionHistory(
  state: FileHistoryState,
  action: string,
  fileId: string,
  incomingVersion: any,
  minKeep: number,
  maxDays: number,
  dailyDays: number,
  respectPins: boolean,
  nowMs: number,
  dedupeByHash: boolean
): any {
  if (!state.versionsByFile[fileId]) {
    state.versionsByFile[fileId] = [];
  }
  const list = state.versionsByFile[fileId];

  if (action === 'add' || action === 'add_and_prune') {
    if (incomingVersion) {
      let duplicate = false;
      if (dedupeByHash && list.length > 0) {
        let highestRev = -1;
        let latestObj: any = null;
        for (let i = 0; i < list.length; i++) {
          if (list[i].revision > highestRev) {
            highestRev = list[i].revision;
            latestObj = list[i];
          }
        }
        if (latestObj && latestObj.contentHash === incomingVersion.contentHash) {
          duplicate = true;
        }
      }
      if (!duplicate) {
        list.push(incomingVersion);
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            if (list[i].revision > list[j].revision) {
              const tmp = list[i];
              list[i] = list[j];
              list[j] = tmp;
            }
          }
        }
        state.auditTrail.push({ op: 'add', fileId, versionId: incomingVersion.versionId, ts: nowMs });
      }
    }
    if (action === 'add') {
      return { added: true, count: list.length };
    }
  }

  if (action === 'prune' || action === 'add_and_prune') {
    if (list.length === 0) {
      return { fileId, retainedIds: [], removedIds: [], reclaimedBytes: 0 };
    }
    const sortedDesc: any[] = [];
    for (let i = 0; i < list.length; i++) {
      sortedDesc.push(list[i]);
    }
    for (let i = 0; i < sortedDesc.length; i++) {
      for (let j = i + 1; j < sortedDesc.length; j++) {
        if (sortedDesc[i].revision < sortedDesc[j].revision) {
          const tmp = sortedDesc[i];
          sortedDesc[i] = sortedDesc[j];
          sortedDesc[j] = tmp;
        }
      }
    }

    const keepIds: Record<string, boolean> = {};
    const dayBuckets: Record<string, boolean> = {};
    for (let i = 0; i < sortedDesc.length; i++) {
      const v = sortedDesc[i];
      if (i === 0) {
        keepIds[v.versionId] = true;
      } else if (i < minKeep) {
        keepIds[v.versionId] = true;
      } else {
        if (respectPins && v.pinned === true) {
          keepIds[v.versionId] = true;
        } else {
          const diff = nowMs - v.createdAtMs;
          if (diff <= maxDays * 86400000) {
            if (diff <= dailyDays * 86400000) {
              const d = new Date(v.createdAtMs);
              const key = `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
              if (!dayBuckets[key]) {
                dayBuckets[key] = true;
                keepIds[v.versionId] = true;
              }
            }
          }
        }
      }
    }

    const nextList: any[] = [];
    const removedIds: string[] = [];
    const retainedIds: string[] = [];
    let bytes = 0;

    for (let i = 0; i < list.length; i++) {
      const v = list[i];
      if (keepIds[v.versionId]) {
        nextList.push(v);
        retainedIds.push(v.versionId);
      } else {
        removedIds.push(v.versionId);
        bytes += Number(v.sizeBytes || 0);
      }
    }

    state.versionsByFile[fileId] = nextList;
    state.lastPrunedAt = nowMs;
    state.totalReclaimed = (state.totalReclaimed || 0) + bytes;
    state.auditTrail.push({ op: 'prune', fileId, removed: removedIds.length, ts: nowMs });
    return { fileId, retainedIds, removedIds, reclaimedBytes: bytes };
  }

  return null;
}
