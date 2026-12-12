import React, { useEffect, useRef, useState } from 'react';

const VARIANT_CONFIG = {
  info: { className: 'toast-info', icon: 'i' },
  success: { className: 'toast-success', icon: '✓' },
  warning: { className: 'toast-warning', icon: '!' },
  error: { className: 'toast-error', icon: '×' },
};

function useAutoDismiss(durationMs, isPaused, onDismiss) {
  const [remainingMs, setRemainingMs] = useState(durationMs);
  const lastTickRef = useRef(Date.now());

  useEffect(() => {
    setRemainingMs(durationMs);
  }, [durationMs]);

  useEffect(() => {
    if (isPaused || durationMs <= 0) return undefined;
    lastTickRef.current = Date.now();
    const intervalId = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTickRef.current;
      lastTickRef.current = now;
      setRemainingMs((prev) => {
        const next = prev - elapsed;
        if (next <= 0) {
          clearInterval(intervalId);
          onDismiss();
          return 0;
        }
        return next;
      });
    }, 50);
    return () => clearInterval(intervalId);
  }, [isPaused, durationMs, onDismiss]);

  return durationMs > 0 ? Math.max(0, Math.min(100, (remainingMs / durationMs) * 100)) : 100;
}

export default function ToastAlertBanner({
  variant = 'info',
  title,
  message,
  durationMs = 4500,
  actionLabel,
  onAction,
  onDismiss = () => {},
}) {
  const [isPaused, setIsPaused] = useState(false);
  const progressPercent = useAutoDismiss(durationMs, isPaused, onDismiss);
  const theme = VARIANT_CONFIG[variant] || VARIANT_CONFIG.info;

  return (
    <aside
      role="status"
      aria-live="polite"
      className={`toast-banner ${theme.className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <span className="toast-icon" aria-hidden="true">{theme.icon}</span>
      <div className="toast-body">
        {title && <strong className="toast-title">{title}</strong>}
        <p className="toast-message">{message}</p>
      </div>
      <div className="toast-actions">
        {actionLabel && onAction && (
          <button type="button" className="toast-action-btn" onClick={onAction}>{actionLabel}</button>
        )}
        <button type="button" className="toast-close-btn" onClick={onDismiss} aria-label="Dismiss">Close</button>
      </div>
      <div className="toast-progress" style={{ width: `${progressPercent}%` }} />
    </aside>
  );
}
