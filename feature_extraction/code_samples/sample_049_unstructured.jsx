import React, { useEffect, useRef, useState } from 'react';

export function CommandPalette(props) {
  const [isOpen, setIsOpen] = useState(Boolean(props.open));
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [recentIds, setRecentIds] = useState(props.initialRecentIds ? props.initialRecentIds : []);
  const [activeTab, setActiveTab] = useState('All');
  const [lastExecuted, setLastExecuted] = useState('');
  const searchInputRef = useRef(null);

  const openNow = props.open !== undefined ? props.open : isOpen;
  const allActions = props.actions ? props.actions : [];

  useEffect(() => {
    function handleWinKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const next = !openNow;
        if (props.open === undefined) setIsOpen(next);
        if (props.onOpenChange) props.onOpenChange(next);
        if (!next) {
          setQuery('');
          setSelectedIdx(0);
        }
      } else if (openNow && e.key === 'Escape') {
        e.preventDefault();
        if (props.open === undefined) setIsOpen(false);
        if (props.onOpenChange) props.onOpenChange(false);
        setQuery('');
        setSelectedIdx(0);
      }
    }
    window.addEventListener('keydown', handleWinKey);
    return () => window.removeEventListener('keydown', handleWinKey);
  }, [openNow, props.open, props.onOpenChange]);

  useEffect(() => {
    if (openNow && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [openNow]);

  const q = query.trim().toLowerCase();
  const matchedList = [];

  for (let i = 0; i < allActions.length; i++) {
    const act = allActions[i];
    if (activeTab !== 'All' && (act.group || 'General') !== activeTab) {
      continue;
    }
    if (!q) {
      matchedList.push({
        act: act,
        score: recentIds.indexOf(act.id) !== -1 ? 100 : 10,
        hits: [],
      });
    } else {
      const txt = act.label.toLowerCase();
      let qi = 0;
      let sc = 0;
      let streak = 0;
      const hits = [];
      for (let ci = 0; ci < txt.length && qi < q.length; ci++) {
        if (txt[ci] === q[qi]) {
          hits.push(ci);
          streak = streak + 1;
          sc = sc + 10 + streak * 4 + (ci === 0 || txt[ci - 1] === ' ' ? 8 : 0);
          qi = qi + 1;
        } else {
          streak = 0;
        }
      }
      let kwMatch = false;
      if (qi < q.length && act.keywords && act.keywords.length > 0) {
        const kwJoined = act.keywords.join(' ').toLowerCase();
        let kqi = 0;
        for (let ki = 0; ki < kwJoined.length && kqi < q.length; ki++) {
          if (kwJoined[ki] === q[kqi]) kqi = kqi + 1;
        }
        if (kqi === q.length) {
          kwMatch = true;
          sc = 15;
        }
      }
      if (qi === q.length || kwMatch) {
        if (recentIds.indexOf(act.id) !== -1) sc = sc + 12;
        matchedList.push({ act: act, score: sc, hits: hits });
      }
    }
  }

  matchedList.sort((a, b) => b.score - a.score);

  const recentBucket = [];
  const navBucket = [];
  const workspaceBucket = [];
  const settingsBucket = [];
  const otherBucket = [];

  for (let i = 0; i < matchedList.length; i++) {
    const item = matchedList[i];
    if (!q && recentIds.indexOf(item.act.id) !== -1) {
      recentBucket.push(item);
    } else if (item.act.group === 'Navigation') {
      navBucket.push(item);
    } else if (item.act.group === 'Workspace') {
      workspaceBucket.push(item);
    } else if (item.act.group === 'Settings') {
      settingsBucket.push(item);
    } else {
      otherBucket.push(item);
    }
  }

  const orderedFlat = [].concat(recentBucket, navBucket, workspaceBucket, settingsBucket, otherBucket);

  function executeCommand(item) {
    if (!item || item.act.disabled) return;
    const nextRecents = [item.act.id].concat(recentIds.filter((id) => id !== item.act.id)).slice(0, 5);
    setRecentIds(nextRecents);
    setLastExecuted(item.act.label);
    if (item.act.onSelect) item.act.onSelect(item.act);
    if (props.onRunAction) props.onRunAction(item.act);
    if (props.open === undefined) setIsOpen(false);
    if (props.onOpenChange) props.onOpenChange(false);
    setQuery('');
    setSelectedIdx(0);
  }

  if (!openNow) {
    return (
      <button
        type="button"
        onClick={() => {
          if (props.open === undefined) setIsOpen(true);
          if (props.onOpenChange) props.onOpenChange(true);
        }}
        style={{ padding: '6px 12px', border: '1px solid #cbd5e1', borderRadius: 6, background: '#f8fafc' }}
      >
        Search commands... (Cmd+K) {lastExecuted ? '· Last: ' + lastExecuted : ''}
      </button>
    );
  }

  let runningFlatPos = 0;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        paddingTop: 80,
      }}
    >
      <div style={{ width: 560, background: '#fff', borderRadius: 12, border: '1px solid #cbd5e1', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: 12, borderBottom: '1px solid #e2e8f0', gap: 8 }}>
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            placeholder={props.placeholder ? props.placeholder : 'Type a command or search...'}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            onKeyDown={(e) => {
              if (orderedFlat.length === 0) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIdx((selectedIdx + 1) % orderedFlat.length);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIdx((selectedIdx - 1 + orderedFlat.length) % orderedFlat.length);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                executeCommand(orderedFlat[selectedIdx]);
              }
            }}
            style={{ flex: 1, padding: '8px 10px', border: 'none', outline: 'none', fontSize: 15 }}
          />
          <button
            type="button"
            onClick={() => {
              if (props.open === undefined) setIsOpen(false);
              if (props.onOpenChange) props.onOpenChange(false);
              setQuery('');
              setSelectedIdx(0);
            }}
          >
            Esc
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, padding: '8px 12px', borderBottom: '1px solid #f1f5f9' }}>
          {['All', 'Navigation', 'Workspace', 'Settings'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setSelectedIdx(0);
              }}
              style={{
                padding: '3px 9px',
                fontSize: 12,
                borderRadius: 6,
                border: '1px solid #e2e8f0',
                background: activeTab === tab ? '#0f172a' : '#fff',
                color: activeTab === tab ? '#fff' : '#475569',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        <div style={{ maxHeight: 340, overflowY: 'auto', padding: 8 }}>
          {orderedFlat.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#64748b' }}>No commands matched "{query}".</div>
          ) : null}

          {recentBucket.length > 0 ? (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', padding: '4px 8px' }}>Recent</div>
              {recentBucket.map((entry) => {
                const idx = runningFlatPos++;
                return (
                  <div key={'rec-' + entry.act.id} onMouseEnter={() => setSelectedIdx(idx)} onClick={() => executeCommand(entry)} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 6, cursor: 'pointer', background: idx === selectedIdx ? '#eff6ff' : 'transparent' }}>
                    <div>
                      <span>{entry.act.label.split('').map((ch, ci) => entry.hits.indexOf(ci) !== -1 ? <mark key={ci}>{ch}</mark> : <span key={ci}>{ch}</span>)}</span>
                      {entry.act.subtitle ? <div style={{ fontSize: 11, color: '#64748b' }}>{entry.act.subtitle}</div> : null}
                    </div>
                    {entry.act.shortcut ? <kbd style={{ fontSize: 11 }}>{entry.act.shortcut}</kbd> : null}
                  </div>
                );
              })}
            </div>
          ) : null}

          {navBucket.length > 0 ? (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', padding: '4px 8px' }}>Navigation</div>
              {navBucket.map((entry) => {
                const idx = runningFlatPos++;
                return (
                  <div key={'nav-' + entry.act.id} onMouseEnter={() => setSelectedIdx(idx)} onClick={() => executeCommand(entry)} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 6, cursor: 'pointer', background: idx === selectedIdx ? '#eff6ff' : 'transparent' }}>
                    <div>
                      <span>{entry.act.label.split('').map((ch, ci) => entry.hits.indexOf(ci) !== -1 ? <mark key={ci}>{ch}</mark> : <span key={ci}>{ch}</span>)}</span>
                      {entry.act.subtitle ? <div style={{ fontSize: 11, color: '#64748b' }}>{entry.act.subtitle}</div> : null}
                    </div>
                    {entry.act.shortcut ? <kbd style={{ fontSize: 11 }}>{entry.act.shortcut}</kbd> : null}
                  </div>
                );
              })}
            </div>
          ) : null}

          {workspaceBucket.length > 0 ? (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', padding: '4px 8px' }}>Workspace</div>
              {workspaceBucket.map((entry) => {
                const idx = runningFlatPos++;
                return (
                  <div key={'ws-' + entry.act.id} onMouseEnter={() => setSelectedIdx(idx)} onClick={() => executeCommand(entry)} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 6, cursor: 'pointer', background: idx === selectedIdx ? '#eff6ff' : 'transparent' }}>
                    <div>
                      <span>{entry.act.label.split('').map((ch, ci) => entry.hits.indexOf(ci) !== -1 ? <mark key={ci}>{ch}</mark> : <span key={ci}>{ch}</span>)}</span>
                      {entry.act.subtitle ? <div style={{ fontSize: 11, color: '#64748b' }}>{entry.act.subtitle}</div> : null}
                    </div>
                    {entry.act.shortcut ? <kbd style={{ fontSize: 11 }}>{entry.act.shortcut}</kbd> : null}
                  </div>
                );
              })}
            </div>
          ) : null}

          {settingsBucket.length > 0 ? (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', padding: '4px 8px' }}>Settings</div>
              {settingsBucket.map((entry) => {
                const idx = runningFlatPos++;
                return (
                  <div key={'set-' + entry.act.id} onMouseEnter={() => setSelectedIdx(idx)} onClick={() => executeCommand(entry)} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 6, cursor: 'pointer', background: idx === selectedIdx ? '#eff6ff' : 'transparent' }}>
                    <div>
                      <span>{entry.act.label.split('').map((ch, ci) => entry.hits.indexOf(ci) !== -1 ? <mark key={ci}>{ch}</mark> : <span key={ci}>{ch}</span>)}</span>
                      {entry.act.subtitle ? <div style={{ fontSize: 11, color: '#64748b' }}>{entry.act.subtitle}</div> : null}
                    </div>
                    {entry.act.shortcut ? <kbd style={{ fontSize: 11 }}>{entry.act.shortcut}</kbd> : null}
                  </div>
                );
              })}
            </div>
          ) : null}

          {otherBucket.length > 0 ? (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', padding: '4px 8px' }}>General</div>
              {otherBucket.map((entry) => {
                const idx = runningFlatPos++;
                return (
                  <div key={'oth-' + entry.act.id} onMouseEnter={() => setSelectedIdx(idx)} onClick={() => executeCommand(entry)} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 6, cursor: 'pointer', background: idx === selectedIdx ? '#eff6ff' : 'transparent' }}>
                    <div>
                      <span>{entry.act.label.split('').map((ch, ci) => entry.hits.indexOf(ci) !== -1 ? <mark key={ci}>{ch}</mark> : <span key={ci}>{ch}</span>)}</span>
                      {entry.act.subtitle ? <div style={{ fontSize: 11, color: '#64748b' }}>{entry.act.subtitle}</div> : null}
                    </div>
                    {entry.act.shortcut ? <kbd style={{ fontSize: 11 }}>{entry.act.shortcut}</kbd> : null}
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        <div style={{ display: 'flex', gap: 16, padding: '8px 12px', borderTop: '1px solid #e2e8f0', fontSize: 11, color: '#64748b' }}>
          <span>Up/Down to navigate</span>
          <span>Enter to run</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
