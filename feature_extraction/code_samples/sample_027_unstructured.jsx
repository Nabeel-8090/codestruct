import React, { useEffect, useRef, useState } from 'react';

export default function ToastAlertBanner(props) {
  const [paused, setPaused] = useState(false);
  const [msLeft, setMsLeft] = useState(props.durationMs || 4500);
  const [closed, setClosed] = useState(false);
  const tickRef = useRef(Date.now());

  useEffect(() => {
    setMsLeft(props.durationMs || 4500);
    setClosed(false);
  }, [props.durationMs, props.message, props.title]);

  useEffect(() => {
    if (paused || closed || (props.durationMs || 4500) <= 0) {
      return undefined;
    }
    tickRef.current = Date.now();
    const timer = setInterval(() => {
      const delta = Date.now() - tickRef.current;
      tickRef.current = Date.now();
      setMsLeft((prev) => {
        if (prev - delta <= 0) {
          clearInterval(timer);
          setClosed(true);
          if (props.onDismiss) props.onDismiss();
          return 0;
        }
        return prev - delta;
      });
    }, 50);
    return () => clearInterval(timer);
  }, [paused, closed, props.durationMs, props.onDismiss]);

  if (closed) return null;

  const totalMs = props.durationMs || 4500;
  const pct = totalMs > 0 ? Math.max(0, Math.min(100, (msLeft / totalMs) * 100)) : 100;

  return (
    <div
      role="status"
      className={
        props.variant === 'error'
          ? 'toast-banner toast-error'
          : props.variant === 'warning'
            ? 'toast-banner toast-warning'
            : props.variant === 'success'
              ? 'toast-banner toast-success'
              : 'toast-banner toast-info'
      }
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span>
        {props.variant === 'error' ? '×' : props.variant === 'warning' ? '!' : props.variant === 'success' ? '✓' : 'i'}
      </span>
      <div className="toast-body">
        {props.title ? <strong>{props.title}</strong> : null}
        <p>{props.message}</p>
      </div>
      <div className="toast-actions">
        {props.actionLabel ? (
          props.onAction ? (
            <button type="button" onClick={() => { props.onAction(); setClosed(true); if (props.onDismiss) props.onDismiss(); }}>
              {props.actionLabel}
            </button>
          ) : null
        ) : null}
        <button type="button" onClick={() => { setClosed(true); if (props.onDismiss) props.onDismiss(); }}>
          Close
        </button>
      </div>
      <div className="toast-progress" style={{ width: `${pct}%` }} />
    </div>
  );
}
