import React, { useState, useEffect } from 'react';

export function CodeSnippetBox(props: any) {
  const [linesVisible, setLinesVisible] = useState<any>(
    props.defaultShowLines !== undefined ? props.defaultShowLines : true
  );
  const [copyState, setCopyState] = useState<any>('idle');
  const [errMsg, setErrMsg] = useState<any>(null);

  useEffect(() => {
    if (copyState === 'done') {
      const t = setTimeout(() => setCopyState('idle'), 2000);
      return () => clearTimeout(t);
    }
  }, [copyState]);

  const rawText = props.code ? String(props.code) : '';
  const splitRows = rawText.endsWith('\n') ? rawText.slice(0, -1).split('\n') : rawText.split('\n');

  let langDisplay = props.language || 'TEXT';
  if (langDisplay.toLowerCase() === 'ts') langDisplay = 'TypeScript';
  else if (langDisplay.toLowerCase() === 'tsx') langDisplay = 'React TSX';
  else if (langDisplay.toLowerCase() === 'js') langDisplay = 'JavaScript';
  else if (langDisplay.toLowerCase() === 'py') langDisplay = 'Python';
  else if (langDisplay.toLowerCase() === 'sql') langDisplay = 'SQL';
  else langDisplay = langDisplay.toUpperCase();

  return (
    <div className="snippet-box">
      <div className="snippet-header">
        <div className="snippet-meta">
          <span className="lang-pill">{langDisplay}</span>
          {props.title ? <span className="snippet-title">{props.title}</span> : null}
        </div>
        <div className="snippet-actions">
          <button type="button" onClick={() => setLinesVisible(linesVisible ? false : true)}>
            {linesVisible ? 'Hide lines' : 'Show lines'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (navigator && navigator.clipboard) {
                navigator.clipboard
                  .writeText(rawText)
                  .then(() => {
                    setCopyState('done');
                    setErrMsg(null);
                    if (props.onCopySuccess) props.onCopySuccess(rawText);
                  })
                  .catch(() => {
                    setCopyState('idle');
                    setErrMsg('Failed to copy');
                  });
              } else {
                setErrMsg('Clipboard unavailable');
              }
            }}
          >
            {copyState === 'done' ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>
      {errMsg ? <div className="snippet-err">{errMsg}</div> : null}
      <pre className="snippet-body"><code>{splitRows.map((row: any, index: number) => (
        <div key={index} className="snippet-line">
          {linesVisible ? <span className="line-num">{index + 1}</span> : null}
          <span className="line-text">{row.length > 0 ? row : ' '}</span>
        </div>
      ))}</code></pre>
    </div>
  );
}
