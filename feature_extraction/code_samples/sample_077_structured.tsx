import React, { useEffect, useState } from 'react';

export type BannerUrgency = 'normal' | 'warning' | 'critical';

export interface SessionTimeoutBannerProps {
  initialSecondsRemaining: number;
  warningThresholdSeconds?: number;
  criticalThresholdSeconds?: number;
  isExtending?: boolean;
  onExtendSession: () => Promise<void> | void;
  onSignOut: () => void;
  onExpired?: () => void;
}

const formatDuration = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

const getBannerUrgency = (
  secondsLeft: number,
  warningThreshold: number,
  criticalThreshold: number
): BannerUrgency => {
  if (secondsLeft <= criticalThreshold) return 'critical';
  if (secondsLeft <= warningThreshold) return 'warning';
  return 'normal';
};

export const SessionTimeoutBanner: React.FC<SessionTimeoutBannerProps> = ({
  initialSecondsRemaining,
  warningThresholdSeconds = 120,
  criticalThresholdSeconds = 30,
  isExtending = false,
  onExtendSession,
  onSignOut,
  onExpired,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSecondsRemaining);

  useEffect(() => {
    setSecondsLeft(initialSecondsRemaining);
  }, [initialSecondsRemaining]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onExpired?.();
      return;
    }
    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [secondsLeft, onExpired]);

  const urgency = getBannerUrgency(secondsLeft, warningThresholdSeconds, criticalThresholdSeconds);

  return (
    <aside role="alert" aria-live="polite" className={`session-banner session-banner--${urgency}`}>
      <div className="session-banner__message">
        <strong>Session expiring soon:</strong>{' '}
        <time dateTime={`PT${secondsLeft}S`}>{formatDuration(secondsLeft)}</time> remaining.
      </div>
      <div className="session-banner__actions">
        <button type="button" disabled={isExtending || secondsLeft <= 0} onClick={() => void onExtendSession()}>
          {isExtending ? 'Extending...' : 'Extend Session'}
        </button>
        <button type="button" onClick={onSignOut}>
          Sign Out
        </button>
      </div>
    </aside>
  );
};
