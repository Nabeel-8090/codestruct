import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';

const DEFAULT_MAX_BYTES = 25 * 1024 * 1024;
const DEFAULT_MAX_FILES = 10;
const DEFAULT_ACCEPTED = ['image/png', 'image/jpeg', 'application/pdf', 'text/csv'];
const TICK_INTERVAL_MS = 180;

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

function getFileExtension(name) {
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx).toLowerCase() : '';
}

function isAcceptedType(file, acceptedTypes) {
  if (!acceptedTypes || acceptedTypes.length === 0) return true;
  const ext = getFileExtension(file.name);
  return acceptedTypes.some((rule) => {
    if (rule.startsWith('.')) return ext === rule.toLowerCase();
    if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

function validateCandidateFile(file, existingQueue, rules) {
  if (!isAcceptedType(file, rules.acceptedTypes)) {
    return { valid: false, reason: `Unsupported file type (${file.type || getFileExtension(file.name) || 'unknown'})` };
  }
  if (file.size > rules.maxFileSize) {
    return { valid: false, reason: `Exceeds ${formatBytes(rules.maxFileSize)} size limit` };
  }
  if (file.size === 0) {
    return { valid: false, reason: 'File is empty (0 B)' };
  }
  const duplicate = existingQueue.some((item) => item.name === file.name && item.size === file.size);
  if (duplicate) {
    return { valid: false, reason: 'File is already in the upload queue' };
  }
  return { valid: true, reason: null };
}

function computeQueueSummary(items) {
  return items.reduce(
    (acc, item) => {
      acc.total += 1;
      acc.totalBytes += item.size;
      acc.loadedBytes += Math.round((item.progress / 100) * item.size);
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    },
    { total: 0, queued: 0, uploading: 0, completed: 0, failed: 0, cancelled: 0, totalBytes: 0, loadedBytes: 0 }
  );
}

function useUploadQueue({ maxFileSize, maxFiles, acceptedTypes, uploadFn, onComplete }) {
  const [queue, setQueue] = useState([]);
  const [rejections, setRejections] = useState([]);
  const timersRef = useRef(new Map());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => clearInterval(timerId));
      timers.clear();
    };
  }, []);

  const stopTimer = useCallback((id) => {
    const timerId = timersRef.current.get(id);
    if (timerId) {
      clearInterval(timerId);
      timersRef.current.delete(id);
    }
  }, []);

  const runSimulatedUpload = useCallback(
    (item) => {
      stopTimer(item.id);
      setQueue((prev) => prev.map((entry) => (entry.id === item.id ? { ...entry, status: 'uploading', error: null } : entry)));

      if (uploadFn) {
        Promise.resolve(uploadFn(item.file, (pct) => {
          setQueue((prev) => prev.map((entry) => (entry.id === item.id ? { ...entry, progress: Math.min(100, pct) } : entry)));
        }))
          .then(() => {
            setQueue((prev) => prev.map((entry) => (entry.id === item.id ? { ...entry, status: 'completed', progress: 100 } : entry)));
            onComplete?.(item.file);
          })
          .catch((err) => {
            setQueue((prev) =>
              prev.map((entry) => (entry.id === item.id ? { ...entry, status: 'failed', error: err?.message || 'Upload failed' } : entry))
            );
          });
        return;
      }

      const timerId = setInterval(() => {
        setQueue((prev) =>
          prev.map((entry) => {
            if (entry.id !== item.id || entry.status !== 'uploading') return entry;
            const nextProgress = Math.min(100, entry.progress + 18);
            if (nextProgress >= 100) {
              stopTimer(item.id);
              onComplete?.(entry.file);
              return { ...entry, progress: 100, status: 'completed' };
            }
            return { ...entry, progress: nextProgress };
          })
        );
      }, TICK_INTERVAL_MS);
      timersRef.current.set(item.id, timerId);
    },
    [uploadFn, onComplete, stopTimer]
  );

  const enqueueFiles = useCallback(
    (fileList) => {
      const incoming = Array.from(fileList || []);
      if (incoming.length === 0) return;

      const acceptedItems = [];
      const rejectedItems = [];
      let availableSlots = Math.max(0, maxFiles - queue.length);

      incoming.forEach((file, idx) => {
        if (availableSlots <= 0) {
          rejectedItems.push({ id: `rej-${Date.now()}-${idx}`, name: file.name, reason: `Maximum queue limit of ${maxFiles} files reached` });
          return;
        }
        const check = validateCandidateFile(file, [...queue, ...acceptedItems], { acceptedTypes, maxFileSize });
        if (!check.valid) {
          rejectedItems.push({ id: `rej-${Date.now()}-${idx}`, name: file.name, reason: check.reason });
          return;
        }
        availableSlots -= 1;
        acceptedItems.push({
          id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
          file,
          name: file.name,
          size: file.size,
          type: file.type || getFileExtension(file.name),
          progress: 0,
          status: 'queued',
          error: null,
        });
      });

      if (rejectedItems.length > 0) setRejections((prev) => [...rejectedItems, ...prev]);
      if (acceptedItems.length > 0) {
        setQueue((prev) => [...prev, ...acceptedItems]);
        acceptedItems.forEach((item) => runSimulatedUpload(item));
      }
    },
    [queue, maxFiles, acceptedTypes, maxFileSize, runSimulatedUpload]
  );

  const cancelItem = useCallback(
    (id) => {
      stopTimer(id);
      setQueue((prev) => prev.map((entry) => (entry.id === id ? { ...entry, status: 'cancelled' } : entry)));
    },
    [stopTimer]
  );

  const retryItem = useCallback(
    (id) => {
      const target = queue.find((entry) => entry.id === id);
      if (!target) return;
      const resetItem = { ...target, progress: 0, status: 'queued', error: null };
      setQueue((prev) => prev.map((entry) => (entry.id === id ? resetItem : entry)));
      runSimulatedUpload(resetItem);
    },
    [queue, runSimulatedUpload]
  );

  const removeItem = useCallback(
    (id) => {
      stopTimer(id);
      setQueue((prev) => prev.filter((entry) => entry.id !== id));
    },
    [stopTimer]
  );

  const clearFinished = useCallback(() => {
    setQueue((prev) => prev.filter((entry) => entry.status === 'uploading' || entry.status === 'queued'));
  }, []);

  const dismissRejection = useCallback((id) => {
    setRejections((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { queue, rejections, enqueueFiles, cancelItem, retryItem, removeItem, clearFinished, dismissRejection };
}

function DropzoneArea({ isDragging, disabled, acceptedTypes, maxFileSize, onDragState, onFilesSelected }) {
  const inputRef = useRef(null);

  const handleDrop = (event) => {
    event.preventDefault();
    onDragState(false);
    if (!disabled) onFilesSelected(event.dataTransfer.files);
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      className={isDragging ? 'dropzone dropzone-active' : 'dropzone'}
      onDragEnter={(e) => { e.preventDefault(); if (!disabled) onDragState(true); }}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) onDragState(true); }}
      onDragLeave={(e) => { e.preventDefault(); onDragState(false); }}
      onDrop={handleDrop}
      onClick={() => { if (!disabled) inputRef.current?.click(); }}
      onKeyDown={(e) => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) inputRef.current?.click(); }}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={acceptedTypes.join(',')}
        hidden
        onChange={(e) => {
          onFilesSelected(e.target.files);
          e.target.value = '';
        }}
      />
      <p className="dropzone-title">{isDragging ? 'Release to queue files' : 'Drag and drop files here, or click to browse'}</p>
      <p className="dropzone-hint">
        Accepted: {acceptedTypes.join(', ')} | Max {formatBytes(maxFileSize)} per file
      </p>
    </div>
  );
}

function RejectionBanner({ rejections, onDismiss }) {
  if (rejections.length === 0) return null;
  return (
    <ul className="rejection-list" role="alert">
      {rejections.map((err) => (
        <li key={err.id} className="rejection-item">
          <span><strong>{err.name}:</strong> {err.reason}</span>
          <button type="button" onClick={() => onDismiss(err.id)} aria-label={`Dismiss ${err.name}`}>Dismiss</button>
        </li>
      ))}
    </ul>
  );
}

function QueueItemRow({ item, onCancel, onRetry, onRemove }) {
  const statusLabels = {
    queued: 'Queued',
    uploading: `${item.progress}%`,
    completed: 'Completed',
    failed: item.error || 'Failed',
    cancelled: 'Cancelled',
  };

  return (
    <li className={`queue-row queue-row-${item.status}`}>
      <div className="queue-meta">
        <span className="queue-name">{item.name}</span>
        <span className="queue-size">{formatBytes(item.size)}</span>
      </div>
      <div className="queue-progress-track" role="progressbar" aria-valuenow={item.progress} aria-valuemin={0} aria-valuemax={100}>
        <div className="queue-progress-fill" style={{ width: `${item.progress}%` }} />
      </div>
      <div className="queue-actions">
        <span className="queue-status">{statusLabels[item.status]}</span>
        {item.status === 'uploading' && <button type="button" onClick={() => onCancel(item.id)}>Cancel</button>}
        {(item.status === 'failed' || item.status === 'cancelled') && <button type="button" onClick={() => onRetry(item.id)}>Retry</button>}
        {item.status !== 'uploading' && <button type="button" onClick={() => onRemove(item.id)}>Remove</button>}
      </div>
    </li>
  );
}

export function FileUploadManager({
  maxFileSize = DEFAULT_MAX_BYTES,
  maxFiles = DEFAULT_MAX_FILES,
  acceptedTypes = DEFAULT_ACCEPTED,
  uploadFn,
  onComplete,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const { queue, rejections, enqueueFiles, cancelItem, retryItem, removeItem, clearFinished, dismissRejection } = useUploadQueue({
    maxFileSize,
    maxFiles,
    acceptedTypes,
    uploadFn,
    onComplete,
  });

  const summary = useMemo(() => computeQueueSummary(queue), [queue]);
  const hasFinished = summary.completed + summary.failed + summary.cancelled > 0;
  const overallPercent = summary.totalBytes > 0 ? Math.round((summary.loadedBytes / summary.totalBytes) * 100) : 0;

  return (
    <section className="upload-manager">
      <DropzoneArea
        isDragging={isDragging}
        disabled={queue.length >= maxFiles}
        acceptedTypes={acceptedTypes}
        maxFileSize={maxFileSize}
        onDragState={setIsDragging}
        onFilesSelected={enqueueFiles}
      />
      <RejectionBanner rejections={rejections} onDismiss={dismissRejection} />
      {queue.length > 0 && (
        <div className="queue-container">
          <div className="queue-header">
            <span>
              {summary.completed}/{summary.total} uploaded ({overallPercent}% of {formatBytes(summary.totalBytes)})
            </span>
            {hasFinished && (
              <button type="button" onClick={clearFinished}>Clear Finished</button>
            )}
          </div>
          <ul className="queue-list">
            {queue.map((item) => (
              <QueueItemRow key={item.id} item={item} onCancel={cancelItem} onRetry={retryItem} onRemove={removeItem} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
