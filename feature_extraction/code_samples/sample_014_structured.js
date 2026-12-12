const DEFAULT_CHUNK_SIZE = 256 * 1024;
const DEFAULT_CONCURRENCY = 3;
const DEFAULT_MAX_RETRIES = 3;

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function computeCrc32Hex(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

export function computeFnv1aHex(bytes) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i += 1) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function computeCombinedDigest(bytes) {
  return `${computeCrc32Hex(bytes)}:${computeFnv1aHex(bytes)}`;
}

function toUint8Array(payload) {
  if (payload instanceof Uint8Array) return payload;
  if (payload instanceof ArrayBuffer) return new Uint8Array(payload);
  if (typeof payload === 'string') return new TextEncoder().encode(payload);
  throw new TypeError('Unsupported file payload; expected Uint8Array, ArrayBuffer, or string.');
}

export function splitIntoChunks(fileId, rawPayload, chunkSize = DEFAULT_CHUNK_SIZE) {
  if (!fileId) throw new Error('fileId is required.');
  if (chunkSize <= 0) throw new RangeError('chunkSize must be greater than zero.');

  const bytes = toUint8Array(rawPayload);
  const totalChunks = Math.max(1, Math.ceil(bytes.length / chunkSize));
  const chunks = [];

  for (let index = 0; index < totalChunks; index += 1) {
    const start = index * chunkSize;
    const end = Math.min(bytes.length, start + chunkSize);
    const slice = bytes.subarray(start, end);
    chunks.push({
      fileId,
      chunkId: `${fileId}#${index}`,
      index,
      offset: start,
      size: slice.length,
      digest: computeCombinedDigest(slice),
      data: slice,
      attempts: 0,
      status: 'pending',
      etag: null,
      lastError: null,
    });
  }

  return {
    fileId,
    totalBytes: bytes.length,
    fileDigest: computeCombinedDigest(bytes),
    chunks,
  };
}

export class RetryBackoffPolicy {
  constructor({ maxRetries = DEFAULT_MAX_RETRIES, baseDelayMs = 150, maxDelayMs = 4000 } = {}) {
    this.maxRetries = maxRetries;
    this.baseDelayMs = baseDelayMs;
    this.maxDelayMs = maxDelayMs;
  }

  canRetry(attemptNumber, error) {
    if (error && error.nonRetryable) return false;
    return attemptNumber <= this.maxRetries;
  }

  getDelayMs(attemptNumber) {
    const exponential = this.baseDelayMs * (2 ** Math.max(0, attemptNumber - 1));
    return Math.min(this.maxDelayMs, exponential);
  }
}

export class ManifestAssembler {
  static build(fileRecord) {
    const ordered = [...fileRecord.chunks].sort((a, b) => a.index - b.index);
    const missing = ordered.filter((chunk) => chunk.status !== 'completed');
    if (missing.length > 0) {
      throw new Error(`Cannot assemble manifest; ${missing.length} chunk(s) incomplete.`);
    }

    let expectedOffset = 0;
    const parts = [];
    for (const chunk of ordered) {
      if (chunk.offset !== expectedOffset) {
        throw new Error(`Chunk ${chunk.index} offset mismatch: expected ${expectedOffset}, got ${chunk.offset}.`);
      }
      expectedOffset += chunk.size;
      parts.push({
        index: chunk.index,
        chunkId: chunk.chunkId,
        offset: chunk.offset,
        size: chunk.size,
        digest: chunk.digest,
        etag: chunk.etag,
      });
    }

    if (expectedOffset !== fileRecord.totalBytes) {
      throw new Error(`Total assembled bytes ${expectedOffset} do not match file size ${fileRecord.totalBytes}.`);
    }

    const manifestSeed = parts.map((p) => `${p.index}:${p.digest}:${p.etag || ''}`).join('|');
    const manifestHash = computeCombinedDigest(new TextEncoder().encode(manifestSeed));

    return {
      fileId: fileRecord.fileId,
      fileName: fileRecord.fileName,
      mimeType: fileRecord.mimeType,
      totalBytes: fileRecord.totalBytes,
      fileDigest: fileRecord.fileDigest,
      chunkCount: parts.length,
      manifestHash,
      completedAt: new Date().toISOString(),
      parts,
    };
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class ChunkedUploadQueue {
  constructor(transport, options = {}) {
    if (!transport || typeof transport.uploadChunk !== 'function') {
      throw new TypeError('Transport with uploadChunk(chunkMeta, data) method is required.');
    }
    this.transport = transport;
    this.chunkSize = options.chunkSize ?? DEFAULT_CHUNK_SIZE;
    this.concurrency = options.concurrency ?? DEFAULT_CONCURRENCY;
    this.retryPolicy = new RetryBackoffPolicy(options.retry);
    this.files = new Map();
    this.pendingQueue = [];
    this.activeCount = 0;
    this.paused = false;
    this.listeners = new Set();
    this.drainResolvers = [];
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(eventType, payload) {
    for (const listener of this.listeners) {
      listener({ type: eventType, timestamp: Date.now(), ...payload });
    }
  }

  enqueue({ fileId, fileName, mimeType = 'application/octet-stream', data }) {
    if (this.files.has(fileId)) {
      throw new Error(`File ${fileId} is already registered in queue.`);
    }
    const split = splitIntoChunks(fileId, data, this.chunkSize);
    const record = {
      fileId,
      fileName,
      mimeType,
      totalBytes: split.totalBytes,
      fileDigest: split.fileDigest,
      chunks: split.chunks,
      status: 'queued',
      manifest: null,
      error: null,
    };
    this.files.set(fileId, record);

    for (const chunk of record.chunks) {
      this.pendingQueue.push(chunk);
    }

    this.emit('file:enqueued', { fileId, chunkCount: record.chunks.length, totalBytes: record.totalBytes });
    this.schedule();
    return this.getFileProgress(fileId);
  }

  pause() {
    this.paused = true;
    this.emit('queue:paused', { pending: this.pendingQueue.length, active: this.activeCount });
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.emit('queue:resumed', { pending: this.pendingQueue.length });
    this.schedule();
  }

  cancelFile(fileId) {
    const record = this.files.get(fileId);
    if (!record) return false;
    record.status = 'cancelled';
    this.pendingQueue = this.pendingQueue.filter((chunk) => chunk.fileId !== fileId);
    for (const chunk of record.chunks) {
      if (chunk.status === 'pending') {
        chunk.status = 'cancelled';
      }
    }
    this.emit('file:cancelled', { fileId });
    this.checkIdleResolvers();
    return true;
  }

  getFileProgress(fileId) {
    const record = this.files.get(fileId);
    if (!record) return null;
    const completedChunks = record.chunks.filter((c) => c.status === 'completed');
    const uploadedBytes = completedChunks.reduce((sum, c) => sum + c.size, 0);
    const ratio = record.totalBytes === 0 ? 1 : uploadedBytes / record.totalBytes;

    return {
      fileId: record.fileId,
      fileName: record.fileName,
      status: record.status,
      completedChunks: completedChunks.length,
      totalChunks: record.chunks.length,
      uploadedBytes,
      totalBytes: record.totalBytes,
      progressPercent: Math.round(ratio * 1000) / 10,
      manifest: record.manifest,
      error: record.error,
    };
  }

  exportResumeState(fileId) {
    const record = this.files.get(fileId);
    if (!record) return null;
    return {
      fileId: record.fileId,
      fileName: record.fileName,
      mimeType: record.mimeType,
      totalBytes: record.totalBytes,
      fileDigest: record.fileDigest,
      completedIndices: record.chunks.filter((c) => c.status === 'completed').map((c) => ({
        index: c.index,
        etag: c.etag,
        digest: c.digest,
      })),
    };
  }

  restoreFromState(savedState, rawPayload) {
    const completedMap = new Map(savedState.completedIndices.map((item) => [item.index, item]));
    const split = splitIntoChunks(savedState.fileId, rawPayload, this.chunkSize);
    if (split.fileDigest !== savedState.fileDigest) {
      throw new Error('Cannot resume upload: local file digest does not match saved session.');
    }

    const record = {
      fileId: savedState.fileId,
      fileName: savedState.fileName,
      mimeType: savedState.mimeType,
      totalBytes: split.totalBytes,
      fileDigest: split.fileDigest,
      chunks: split.chunks,
      status: 'uploading',
      manifest: null,
      error: null,
    };

    for (const chunk of record.chunks) {
      const prior = completedMap.get(chunk.index);
      if (prior && prior.digest === chunk.digest) {
        chunk.status = 'completed';
        chunk.etag = prior.etag;
      } else {
        this.pendingQueue.push(chunk);
      }
    }

    this.files.set(record.fileId, record);
    this.finalizeIfReady(record);
    this.schedule();
    return this.getFileProgress(record.fileId);
  }

  schedule() {
    while (!this.paused && this.activeCount < this.concurrency && this.pendingQueue.length > 0) {
      const nextChunk = this.pendingQueue.shift();
      const record = this.files.get(nextChunk.fileId);
      if (!record || record.status === 'cancelled') continue;

      record.status = 'uploading';
      this.activeCount += 1;
      this.runChunkTask(nextChunk, record);
    }
    this.checkIdleResolvers();
  }

  async runChunkTask(chunk, record) {
    chunk.status = 'uploading';
    chunk.attempts += 1;

    try {
      const response = await this.transport.uploadChunk(
        {
          fileId: chunk.fileId,
          chunkId: chunk.chunkId,
          index: chunk.index,
          offset: chunk.offset,
          size: chunk.size,
          digest: chunk.digest,
        },
        chunk.data,
      );

      if (response && response.digest && response.digest !== chunk.digest) {
        throw new Error(`Checksum mismatch on ${chunk.chunkId}: server=${response.digest}, local=${chunk.digest}`);
      }

      chunk.status = 'completed';
      chunk.etag = response?.etag ?? `etag-${chunk.index}`;
      chunk.lastError = null;
      this.emit('chunk:completed', { fileId: chunk.fileId, chunkIndex: chunk.index });
      this.finalizeIfReady(record);
    } catch (error) {
      chunk.lastError = error.message || String(error);
      if (record.status !== 'cancelled' && this.retryPolicy.canRetry(chunk.attempts, error)) {
        chunk.status = 'pending';
        const waitMs = this.retryPolicy.getDelayMs(chunk.attempts);
        this.emit('chunk:retry', { fileId: chunk.fileId, chunkIndex: chunk.index, attempt: chunk.attempts, waitMs });
        await delay(waitMs);
        if (record.status !== 'cancelled') {
          this.pendingQueue.unshift(chunk);
        }
      } else {
        chunk.status = 'failed';
        record.status = 'failed';
        record.error = chunk.lastError;
        this.emit('file:failed', { fileId: chunk.fileId, chunkIndex: chunk.index, error: chunk.lastError });
      }
    } finally {
      this.activeCount -= 1;
      this.schedule();
    }
  }

  finalizeIfReady(record) {
    if (record.status === 'cancelled' || record.status === 'failed') return;
    const allDone = record.chunks.every((chunk) => chunk.status === 'completed');
    if (!allDone) return;

    try {
      record.manifest = ManifestAssembler.build(record);
      record.status = 'completed';
      this.emit('file:completed', { fileId: record.fileId, manifest: record.manifest });
    } catch (error) {
      record.status = 'failed';
      record.error = error.message;
      this.emit('file:failed', { fileId: record.fileId, error: error.message });
    }
  }

  checkIdleResolvers() {
    if (this.activeCount === 0 && (this.pendingQueue.length === 0 || this.paused)) {
      while (this.drainResolvers.length > 0) {
        const resolve = this.drainResolvers.shift();
        resolve();
      }
    }
  }

  waitUntilIdle() {
    if (this.activeCount === 0 && (this.pendingQueue.length === 0 || this.paused)) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.drainResolvers.push(resolve);
    });
  }
}
