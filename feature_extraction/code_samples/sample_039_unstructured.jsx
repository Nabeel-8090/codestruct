import React, { useState, useRef, useEffect } from 'react';

export function FileUploadManager(props) {
  const maxBytes = props.maxFileSize || 26214400;
  const maxCount = props.maxFiles || 10;
  const allowed = props.acceptedTypes || ['image/png', 'image/jpeg', 'application/pdf', 'text/csv'];

  const [items, setItems] = useState([]);
  const [errors, setErrors] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [filterMode, setFilterMode] = useState('all');
  const [sortBy, setSortBy] = useState('added');
  const [pausedIds, setPausedIds] = useState({});
  const pickerRef = useRef(null);
  const intervalMap = useRef({});

  useEffect(() => {
    const map = intervalMap.current;
    return () => {
      Object.keys(map).forEach((k) => {
        clearInterval(map[k]);
      });
    };
  }, []);

  const beginUpload = (entry) => {
    if (intervalMap.current[entry.id]) {
      clearInterval(intervalMap.current[entry.id]);
    }
    setItems((prev) => prev.map((x) => (x.id === entry.id ? { ...x, status: 'uploading', error: null } : x)));
    if (props.uploadFn) {
      Promise.resolve(
        props.uploadFn(entry.file, (p) => {
          setItems((prev) => prev.map((x) => (x.id === entry.id ? { ...x, progress: p > 100 ? 100 : p } : x)));
        })
      )
        .then(() => {
          setItems((prev) => prev.map((x) => (x.id === entry.id ? { ...x, status: 'completed', progress: 100 } : x)));
          if (props.onComplete) props.onComplete(entry.file);
        })
        .catch((err) => {
          setItems((prev) => prev.map((x) => (x.id === entry.id ? { ...x, status: 'failed', error: err ? err.message : 'Upload failed' } : x)));
        });
      return;
    }
    intervalMap.current[entry.id] = setInterval(() => {
      setItems((prev) =>
        prev.map((x) => {
          if (x.id !== entry.id) return x;
          if (x.status !== 'uploading') return x;
          const next = x.progress + 18;
          if (next >= 100) {
            clearInterval(intervalMap.current[entry.id]);
            delete intervalMap.current[entry.id];
            if (props.onComplete) props.onComplete(x.file);
            return { ...x, progress: 100, status: 'completed' };
          }
          return { ...x, progress: next };
        })
      );
    }, 180);
  };

  const handleDropFiles = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (items.length >= maxCount) return;
    const raw = Array.from(e.dataTransfer.files || []);
    const nextValid = [];
    const nextErrs = [];
    let slots = maxCount - items.length;
    for (let i = 0; i < raw.length; i += 1) {
      const f = raw[i];
      if (slots <= 0) {
        nextErrs.push({ id: `err-${Date.now()}-${i}`, name: f.name, reason: `Maximum queue limit of ${maxCount} files reached` });
        continue;
      }
      const dot = f.name.lastIndexOf('.');
      const ext = dot >= 0 ? f.name.slice(dot).toLowerCase() : '';
      let typeOk = false;
      for (let j = 0; j < allowed.length; j += 1) {
        if (allowed[j].startsWith('.') && ext === allowed[j].toLowerCase()) typeOk = true;
        else if (allowed[j].endsWith('/*') && f.type.startsWith(allowed[j].slice(0, -1))) typeOk = true;
        else if (f.type === allowed[j]) typeOk = true;
      }
      if (!typeOk) {
        nextErrs.push({ id: `err-${Date.now()}-${i}`, name: f.name, reason: `Unsupported file type (${f.type || ext || 'unknown'})` });
        continue;
      }
      if (f.size > maxBytes) {
        nextErrs.push({ id: `err-${Date.now()}-${i}`, name: f.name, reason: `Exceeds ${(maxBytes / 1048576).toFixed(1)} MB size limit` });
        continue;
      }
      if (f.size === 0) {
        nextErrs.push({ id: `err-${Date.now()}-${i}`, name: f.name, reason: 'File is empty (0 B)' });
        continue;
      }
      let dup = false;
      for (let k = 0; k < items.length; k += 1) {
        if (items[k].name === f.name && items[k].size === f.size) dup = true;
      }
      for (let k = 0; k < nextValid.length; k += 1) {
        if (nextValid[k].name === f.name && nextValid[k].size === f.size) dup = true;
      }
      if (dup) {
        nextErrs.push({ id: `err-${Date.now()}-${i}`, name: f.name, reason: 'File is already in the upload queue' });
        continue;
      }
      slots -= 1;
      nextValid.push({ id: `${f.name}-${f.size}-${Date.now()}-${i}`, file: f, name: f.name, size: f.size, progress: 0, status: 'queued', error: null });
    }
    if (nextErrs.length > 0) setErrors((prev) => [...nextErrs, ...prev]);
    if (nextValid.length > 0) {
      setItems((prev) => [...prev, ...nextValid]);
      nextValid.forEach((v) => beginUpload(v));
    }
  };

  const handleBrowseFiles = (e) => {
    const raw = Array.from(e.target.files || []);
    e.target.value = '';
    if (items.length >= maxCount) return;
    const nextValid = [];
    const nextErrs = [];
    let slots = maxCount - items.length;
    for (let i = 0; i < raw.length; i += 1) {
      const f = raw[i];
      if (slots <= 0) {
        nextErrs.push({ id: `err-b-${Date.now()}-${i}`, name: f.name, reason: `Maximum queue limit of ${maxCount} files reached` });
        continue;
      }
      const dot = f.name.lastIndexOf('.');
      const ext = dot >= 0 ? f.name.slice(dot).toLowerCase() : '';
      let typeOk = false;
      for (let j = 0; j < allowed.length; j += 1) {
        if (allowed[j].startsWith('.') && ext === allowed[j].toLowerCase()) typeOk = true;
        else if (allowed[j].endsWith('/*') && f.type.startsWith(allowed[j].slice(0, -1))) typeOk = true;
        else if (f.type === allowed[j]) typeOk = true;
      }
      if (!typeOk) {
        nextErrs.push({ id: `err-b-${Date.now()}-${i}`, name: f.name, reason: `Unsupported file type (${f.type || ext || 'unknown'})` });
        continue;
      }
      if (f.size > maxBytes) {
        nextErrs.push({ id: `err-b-${Date.now()}-${i}`, name: f.name, reason: `Exceeds ${(maxBytes / 1048576).toFixed(1)} MB size limit` });
        continue;
      }
      if (f.size === 0) {
        nextErrs.push({ id: `err-b-${Date.now()}-${i}`, name: f.name, reason: 'File is empty (0 B)' });
        continue;
      }
      let dup = false;
      for (let k = 0; k < items.length; k += 1) {
        if (items[k].name === f.name && items[k].size === f.size) dup = true;
      }
      for (let k = 0; k < nextValid.length; k += 1) {
        if (nextValid[k].name === f.name && nextValid[k].size === f.size) dup = true;
      }
      if (dup) {
        nextErrs.push({ id: `err-b-${Date.now()}-${i}`, name: f.name, reason: 'File is already in the upload queue' });
        continue;
      }
      slots -= 1;
      nextValid.push({ id: `${f.name}-${f.size}-${Date.now()}-${i}`, file: f, name: f.name, size: f.size, progress: 0, status: 'queued', error: null });
    }
    if (nextErrs.length > 0) setErrors((prev) => [...nextErrs, ...prev]);
    if (nextValid.length > 0) {
      setItems((prev) => [...prev, ...nextValid]);
      nextValid.forEach((v) => beginUpload(v));
    }
  };

  let doneCount = 0;
  let totalBytes = 0;
  let loadedBytes = 0;
  for (let i = 0; i < items.length; i += 1) {
    totalBytes += items[i].size;
    loadedBytes += Math.round((items[i].progress / 100) * items[i].size);
    if (items[i].status === 'completed') doneCount += 1;
  }
  const visibleItems = items
    .filter((it) => (filterMode === 'all' ? true : it.status === filterMode))
    .slice()
    .sort((a, b) => (sortBy === 'size' ? b.size - a.size : sortBy === 'name' ? a.name.localeCompare(b.name) : 0));

  return (
    <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', maxWidth: '640px' }}>
      <div
        role="button"
        tabIndex={0}
        onDragEnter={(e) => { e.preventDefault(); if (items.length < maxCount) setDragActive(true); }}
        onDragOver={(e) => { e.preventDefault(); if (items.length < maxCount) setDragActive(true); }}
        onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
        onDrop={handleDropFiles}
        onClick={() => { if (items.length < maxCount && pickerRef.current) pickerRef.current.click(); }}
        style={{
          border: dragActive ? '2px dashed #2563eb' : '2px dashed #94a3b8',
          background: dragActive ? '#eff6ff' : '#f8fafc',
          borderRadius: '8px',
          padding: '28px 16px',
          textAlign: 'center',
          cursor: items.length >= maxCount ? 'not-allowed' : 'pointer',
        }}
      >
        <input ref={pickerRef} type="file" multiple accept={allowed.join(',')} hidden onChange={handleBrowseFiles} />
        <div style={{ fontWeight: 600, marginBottom: '4px' }}>{dragActive ? 'Release to queue files' : 'Drag and drop files here, or click to browse'}</div>
        <div style={{ fontSize: '12px', color: '#64748b' }}>
          Accepted: {allowed.join(', ')} | Max {maxBytes >= 1048576 ? `${(maxBytes / 1048576).toFixed(1)} MB` : `${(maxBytes / 1024).toFixed(1)} KB`} per file
        </div>
      </div>

      {errors.length > 0 && (
        <div style={{ marginTop: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', padding: '8px 12px' }}>
          {errors.map((err) => (
            <div key={err.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#b91c1c', marginBottom: '4px' }}>
              <span><strong>{err.name}:</strong> {err.reason}</span>
              <button type="button" onClick={() => setErrors((prev) => prev.filter((x) => x.id !== err.id))}>Dismiss</button>
            </div>
          ))}
        </div>
      )}

      {items.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', fontSize: '13px' }}>
            <span>
              {doneCount}/{items.length} uploaded ({totalBytes > 0 ? Math.round((loadedBytes / totalBytes) * 100) : 0}% of {totalBytes >= 1048576 ? `${(totalBytes / 1048576).toFixed(1)} MB` : `${(totalBytes / 1024).toFixed(1)} KB`})
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <select value={filterMode} onChange={(e) => setFilterMode(e.target.value)}>
                <option value="all">All</option>
                <option value="uploading">Uploading</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
              </select>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="added">Added</option>
                <option value="name">Name</option>
                <option value="size">Size</option>
              </select>
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((x) => x.status === 'uploading' || x.status === 'queued'))}
              >
                Clear Finished
              </button>
            </div>
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {visibleItems.map((it) => (
              <li key={it.id} style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '8px 12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 500 }}>{it.name}</span>
                  <span style={{ color: '#64748b' }}>
                    {it.size >= 1048576 ? `${(it.size / 1048576).toFixed(1)} MB` : it.size >= 1024 ? `${(it.size / 1024).toFixed(1)} KB` : `${it.size} B`}
                  </span>
                </div>
                <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden', marginBottom: '6px' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${it.progress}%`,
                      background: it.status === 'failed' ? '#dc2626' : it.status === 'completed' ? '#16a34a' : it.status === 'cancelled' ? '#94a3b8' : '#2563eb',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                  <span style={{ color: it.status === 'failed' ? '#dc2626' : it.status === 'completed' ? '#15803d' : '#475569' }}>
                    {it.status === 'uploading' ? (pausedIds[it.id] ? 'Paused' : `${it.progress}%`) : it.status === 'completed' ? 'Completed' : it.status === 'failed' ? it.error || 'Failed' : it.status === 'cancelled' ? 'Cancelled' : 'Queued'}
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {it.status === 'uploading' ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (intervalMap.current[it.id]) {
                            clearInterval(intervalMap.current[it.id]);
                            delete intervalMap.current[it.id];
                          }
                          setPausedIds((p) => ({ ...p, [it.id]: false }));
                          setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, status: 'cancelled' } : x)));
                        }}
                      >
                        Cancel
                      </button>
                    ) : it.status === 'failed' || it.status === 'cancelled' ? (
                      <button
                        type="button"
                        onClick={() => {
                          const reset = { ...it, progress: 0, status: 'queued', error: null };
                          setItems((prev) => prev.map((x) => (x.id === it.id ? reset : x)));
                          beginUpload(reset);
                        }}
                      >
                        Retry
                      </button>
                    ) : null}
                    {it.status !== 'uploading' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (intervalMap.current[it.id]) {
                            clearInterval(intervalMap.current[it.id]);
                            delete intervalMap.current[it.id];
                          }
                          setItems((prev) => prev.filter((x) => x.id !== it.id));
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
