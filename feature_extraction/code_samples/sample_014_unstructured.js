export function createUploadCoordinator(transportObj, defaultChunkSize, defaultConc, defaultRetries, baseWaitMs, maxWaitMs, strictDigestCheck) {
  const queueItems = [];
  const fileMap = {};
  const listeners = [];
  const waiters = [];
  let runningWorkers = 0;
  let isPausedFlag = false;

  const tbl = [];
  for (let i = 0; i < 256; i++) {
    let val = i;
    for (let b = 0; b < 8; b++) {
      if ((val & 1) !== 0) {
        val = 0xedb88320 ^ (val >>> 1);
      } else {
        val = val >>> 1;
      }
    }
    tbl.push(val >>> 0);
  }

  function hashSliceBytes(arr) {
    let c = 0xffffffff;
    for (let i = 0; i < arr.length; i++) {
      c = tbl[(c ^ arr[i]) & 0xff] ^ (c >>> 8);
    }
    const p1 = ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
    let f = 0x811c9dc5;
    for (let i = 0; i < arr.length; i++) {
      f ^= arr[i];
      f = Math.imul(f, 0x01000193);
    }
    const p2 = (f >>> 0).toString(16).padStart(8, '0');
    return p1 + ':' + p2;
  }

  function notifyAll(evtName, info) {
    for (let i = 0; i < listeners.length; i++) {
      try {
        listeners[i]({ type: evtName, timestamp: Date.now(), ...info });
      } catch (_err) {
        // ignore observer errors
      }
    }
  }

  function addFileToQueue(fileId, fileName, mimeType, rawData, customChunkSz, savedResumeObj) {
    if (!fileId || fileMap[fileId]) {
      throw new Error('Invalid or duplicate fileId: ' + fileId);
    }
    let bytes;
    if (rawData instanceof Uint8Array) {
      bytes = rawData;
    } else if (rawData instanceof ArrayBuffer) {
      bytes = new Uint8Array(rawData);
    } else if (typeof rawData === 'string') {
      bytes = new TextEncoder().encode(rawData);
    } else {
      throw new TypeError('Unsupported data buffer');
    }

    let fc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      fc = tbl[(fc ^ bytes[i]) & 0xff] ^ (fc >>> 8);
    }
    const fh1 = ((fc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
    let ff = 0x811c9dc5;
    for (let i = 0; i < bytes.length; i++) {
      ff ^= bytes[i];
      ff = Math.imul(ff, 0x01000193);
    }
    const fh2 = (ff >>> 0).toString(16).padStart(8, '0');
    const wholeDigest = fh1 + ':' + fh2;

    if (savedResumeObj && savedResumeObj.fileDigest !== wholeDigest) {
      throw new Error('Saved resume state digest mismatch.');
    }

    const cSize = customChunkSz || defaultChunkSize || 262144;
    const count = Math.max(1, Math.ceil(bytes.length / cSize));
    const list = [];

    for (let idx = 0; idx < count; idx++) {
      const start = idx * cSize;
      const end = start + cSize > bytes.length ? bytes.length : start + cSize;
      const chunkBytes = bytes.subarray(start, end);
      const d = hashSliceBytes(chunkBytes);
      let doneAlready = false;
      let prevTag = null;
      if (savedResumeObj && Array.isArray(savedResumeObj.completedIndices)) {
        for (let r = 0; r < savedResumeObj.completedIndices.length; r++) {
          if (savedResumeObj.completedIndices[r].index === idx && savedResumeObj.completedIndices[r].digest === d) {
            doneAlready = true;
            prevTag = savedResumeObj.completedIndices[r].etag;
            break;
          }
        }
      }
      const chunkObj = {
        fileId: fileId,
        chunkId: fileId + '#' + idx,
        index: idx,
        offset: start,
        size: chunkBytes.length,
        digest: d,
        data: chunkBytes,
        attempts: 0,
        status: doneAlready ? 'completed' : 'pending',
        etag: prevTag,
        lastError: null,
      };
      list.push(chunkObj);
      if (!doneAlready) {
        queueItems.push(chunkObj);
      }
    }

    fileMap[fileId] = {
      fileId: fileId,
      fileName: fileName || 'untitled.bin',
      mimeType: mimeType || 'application/octet-stream',
      totalBytes: bytes.length,
      fileDigest: wholeDigest,
      chunks: list,
      status: 'queued',
      manifest: null,
      error: null,
    };

    let allComplete = true;
    for (let i = 0; i < list.length; i++) {
      if (list[i].status !== 'completed') {
        allComplete = false;
        break;
      }
    }
    if (allComplete) {
      assembleManifestNow(fileMap[fileId]);
    } else {
      notifyAll('file:enqueued', { fileId: fileId, chunkCount: list.length, totalBytes: bytes.length });
      pumpQueue();
    }
    return readProgress(fileId);
  }

  function assembleManifestNow(rec) {
    const sorted = rec.chunks.slice().sort((a, b) => a.index - b.index);
    let cursor = 0;
    const manifestParts = [];
    let seed = '';
    for (let i = 0; i < sorted.length; i++) {
      const ch = sorted[i];
      if (ch.status !== 'completed') {
        rec.status = 'failed';
        rec.error = 'Incomplete chunk ' + ch.index;
        notifyAll('file:failed', { fileId: rec.fileId, error: rec.error });
        return;
      }
      if (ch.offset !== cursor) {
        rec.status = 'failed';
        rec.error = 'Offset gap at chunk ' + ch.index;
        notifyAll('file:failed', { fileId: rec.fileId, error: rec.error });
        return;
      }
      cursor += ch.size;
      manifestParts.push({
        index: ch.index,
        chunkId: ch.chunkId,
        offset: ch.offset,
        size: ch.size,
        digest: ch.digest,
        etag: ch.etag,
      });
      if (seed.length > 0) seed += '|';
      seed += ch.index + ':' + ch.digest + ':' + (ch.etag || '');
    }
    if (cursor !== rec.totalBytes) {
      rec.status = 'failed';
      rec.error = 'Byte total mismatch';
      notifyAll('file:failed', { fileId: rec.fileId, error: rec.error });
      return;
    }
    const seedBytes = new TextEncoder().encode(seed);
    let mc = 0xffffffff;
    for (let i = 0; i < seedBytes.length; i++) {
      mc = tbl[(mc ^ seedBytes[i]) & 0xff] ^ (mc >>> 8);
    }
    const mh1 = ((mc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
    let mf = 0x811c9dc5;
    for (let i = 0; i < seedBytes.length; i++) {
      mf ^= seedBytes[i];
      mf = Math.imul(mf, 0x01000193);
    }
    const mh2 = (mf >>> 0).toString(16).padStart(8, '0');

    rec.manifest = {
      fileId: rec.fileId,
      fileName: rec.fileName,
      mimeType: rec.mimeType,
      totalBytes: rec.totalBytes,
      fileDigest: rec.fileDigest,
      chunkCount: manifestParts.length,
      manifestHash: mh1 + ':' + mh2,
      completedAt: new Date().toISOString(),
      parts: manifestParts,
    };
    rec.status = 'completed';
    notifyAll('file:completed', { fileId: rec.fileId, manifest: rec.manifest });
  }

  function pumpQueue() {
    const limit = defaultConc || 3;
    while (!isPausedFlag && runningWorkers < limit && queueItems.length > 0) {
      const item = queueItems.shift();
      const rec = fileMap[item.fileId];
      if (!rec || rec.status === 'cancelled') continue;
      rec.status = 'uploading';
      runningWorkers++;
      item.status = 'uploading';
      item.attempts++;

      transportObj.uploadChunk(
        {
          fileId: item.fileId,
          chunkId: item.chunkId,
          index: item.index,
          offset: item.offset,
          size: item.size,
          digest: item.digest,
        },
        item.data,
      ).then((res) => {
        if (strictDigestCheck !== false && res && res.digest && res.digest !== item.digest) {
          throw new Error('Digest verification failed for ' + item.chunkId);
        }
        item.status = 'completed';
        item.etag = res && res.etag ? res.etag : 'etag-' + item.index;
        item.lastError = null;
        notifyAll('chunk:completed', { fileId: item.fileId, chunkIndex: item.index });
        let allDone = true;
        for (let i = 0; i < rec.chunks.length; i++) {
          if (rec.chunks[i].status !== 'completed') {
            allDone = false;
            break;
          }
        }
        if (allDone && rec.status !== 'cancelled' && rec.status !== 'failed') {
          assembleManifestNow(rec);
        }
        runningWorkers--;
        pumpQueue();
      }).catch((err) => {
        const msg = err && err.message ? err.message : String(err);
        item.lastError = msg;
        const maxR = defaultRetries !== undefined ? defaultRetries : 3;
        if (rec.status !== 'cancelled' && !(err && err.nonRetryable) && item.attempts <= maxR) {
          item.status = 'pending';
          const bWait = baseWaitMs || 150;
          const mWait = maxWaitMs || 4000;
          const delayMs = Math.min(mWait, bWait * Math.pow(2, item.attempts - 1));
          notifyAll('chunk:retry', { fileId: item.fileId, chunkIndex: item.index, attempt: item.attempts, waitMs: delayMs });
          setTimeout(() => {
            if (rec.status !== 'cancelled') {
              queueItems.unshift(item);
            }
            runningWorkers--;
            pumpQueue();
          }, delayMs);
        } else {
          item.status = 'failed';
          rec.status = 'failed';
          rec.error = msg;
          notifyAll('file:failed', { fileId: item.fileId, chunkIndex: item.index, error: msg });
          runningWorkers--;
          pumpQueue();
        }
      });
    }
    if (runningWorkers === 0 && (queueItems.length === 0 || isPausedFlag)) {
      while (waiters.length > 0) {
        const fn = waiters.shift();
        fn();
      }
    }
  }

  function readProgress(fileId) {
    const rec = fileMap[fileId];
    if (!rec) return null;
    let doneCount = 0;
    let doneBytes = 0;
    for (let i = 0; i < rec.chunks.length; i++) {
      if (rec.chunks[i].status === 'completed') {
        doneCount++;
        doneBytes += rec.chunks[i].size;
      }
    }
    const pct = rec.totalBytes === 0 ? 100 : Math.round((doneBytes / rec.totalBytes) * 1000) / 10;
    return {
      fileId: rec.fileId,
      fileName: rec.fileName,
      status: rec.status,
      completedChunks: doneCount,
      totalChunks: rec.chunks.length,
      uploadedBytes: doneBytes,
      totalBytes: rec.totalBytes,
      progressPercent: pct,
      manifest: rec.manifest,
      error: rec.error,
    };
  }

  return {
    subscribe: (fn) => {
      listeners.push(fn);
      return () => {
        const idx = listeners.indexOf(fn);
        if (idx >= 0) listeners.splice(idx, 1);
      };
    },
    enqueueFile: (fid, name, mime, data, cSz) => addFileToQueue(fid, name, mime, data, cSz, null),
    restoreFile: (saved, data, cSz) => addFileToQueue(saved.fileId, saved.fileName, saved.mimeType, data, cSz, saved),
    pause: () => {
      isPausedFlag = true;
      notifyAll('queue:paused', { pending: queueItems.length, active: runningWorkers });
    },
    resume: () => {
      if (!isPausedFlag) return;
      isPausedFlag = false;
      notifyAll('queue:resumed', { pending: queueItems.length });
      pumpQueue();
    },
    cancel: (fileId) => {
      const rec = fileMap[fileId];
      if (!rec) return false;
      rec.status = 'cancelled';
      for (let i = queueItems.length - 1; i >= 0; i--) {
        if (queueItems[i].fileId === fileId) queueItems.splice(i, 1);
      }
      for (let i = 0; i < rec.chunks.length; i++) {
        if (rec.chunks[i].status === 'pending') rec.chunks[i].status = 'cancelled';
      }
      notifyAll('file:cancelled', { fileId: fileId });
      return true;
    },
    getProgress: readProgress,
    exportState: (fileId) => {
      const rec = fileMap[fileId];
      if (!rec) return null;
      const done = [];
      for (let i = 0; i < rec.chunks.length; i++) {
        if (rec.chunks[i].status === 'completed') {
          done.push({ index: rec.chunks[i].index, etag: rec.chunks[i].etag, digest: rec.chunks[i].digest });
        }
      }
      return { fileId: rec.fileId, fileName: rec.fileName, mimeType: rec.mimeType, totalBytes: rec.totalBytes, fileDigest: rec.fileDigest, completedIndices: done };
    },
    waitUntilIdle: () => {
      if (runningWorkers === 0 && (queueItems.length === 0 || isPausedFlag)) return Promise.resolve();
      return new Promise((resolve) => waiters.push(resolve));
    },
  };
}
