export interface FileVersion {
  readonly versionId: string;
  readonly fileId: string;
  readonly revision: number;
  readonly sizeBytes: number;
  readonly contentHash: string;
  readonly createdAtMs: number;
  readonly authorId: string;
  readonly pinned: boolean;
}

export interface RetentionPolicy {
  readonly minKeepCount: number;
  readonly maxAgeDays: number;
  readonly keepDailyForDays: number;
  readonly keepPinned: boolean;
}

export interface PruneReport {
  readonly fileId: string;
  readonly retainedIds: readonly string[];
  readonly removedIds: readonly string[];
  readonly reclaimedBytes: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function formatDayBucket(timestampMs: number): string {
  const date = new Date(timestampMs);
  return `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}-${date.getUTCDate()}`;
}

export class VersionHistoryTracker {
  private readonly store = new Map<string, FileVersion[]>();

  public addVersion(version: FileVersion): boolean {
    const history = this.store.get(version.fileId) ?? [];
    const latest = history[history.length - 1];
    if (latest && latest.contentHash === version.contentHash) {
      return false;
    }
    const nextHistory = [...history, version].sort((a, b) => a.revision - b.revision);
    this.store.set(version.fileId, nextHistory);
    return true;
  }

  public getVersions(fileId: string): readonly FileVersion[] {
    return this.store.get(fileId) ?? [];
  }

  public getLatestVersion(fileId: string): FileVersion | undefined {
    const history = this.store.get(fileId);
    if (!history || history.length === 0) {
      return undefined;
    }
    return history[history.length - 1];
  }

  public applyRetention(fileId: string, policy: RetentionPolicy, asOfMs: number): PruneReport {
    const history = this.store.get(fileId) ?? [];
    if (history.length === 0) {
      return { fileId, retainedIds: [], removedIds: [], reclaimedBytes: 0 };
    }

    const descending = [...history].sort((a, b) => b.revision - a.revision);
    const keepSet = this.selectRetainedIds(descending, policy, asOfMs);

    const retained: FileVersion[] = [];
    const removedIds: string[] = [];
    let reclaimedBytes = 0;

    for (const version of history) {
      if (keepSet.has(version.versionId)) {
        retained.push(version);
      } else {
        removedIds.push(version.versionId);
        reclaimedBytes += version.sizeBytes;
      }
    }

    this.store.set(fileId, retained);
    return {
      fileId,
      retainedIds: retained.map((v) => v.versionId),
      removedIds,
      reclaimedBytes,
    };
  }

  private selectRetainedIds(
    descending: readonly FileVersion[],
    policy: RetentionPolicy,
    asOfMs: number
  ): Set<string> {
    const keepSet = new Set<string>();
    const seenBuckets = new Set<string>();
    const maxAgeMs = policy.maxAgeDays * DAY_MS;
    const dailyWindowMs = policy.keepDailyForDays * DAY_MS;

    descending.forEach((version, index) => {
      if (index === 0 || index < policy.minKeepCount) {
        keepSet.add(version.versionId);
        return;
      }
      if (policy.keepPinned && version.pinned) {
        keepSet.add(version.versionId);
        return;
      }
      const ageMs = asOfMs - version.createdAtMs;
      if (ageMs > maxAgeMs) {
        return;
      }
      if (ageMs <= dailyWindowMs) {
        const bucket = formatDayBucket(version.createdAtMs);
        if (!seenBuckets.has(bucket)) {
          seenBuckets.add(bucket);
          keepSet.add(version.versionId);
        }
      }
    });

    return keepSet;
  }
}
