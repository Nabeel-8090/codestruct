import React, { useEffect, useState } from 'react';

export const SessionTimeoutBanner = (props: any) => {
  const [sec, setSec] = useState<any>(
    typeof props.initialSecondsRemaining === 'number' ? props.initialSecondsRemaining : 180
  );
  const [busy, setBusy] = useState<boolean>(false);

  useEffect(() => {
    setSec(typeof props.initialSecondsRemaining === 'number' ? props.initialSecondsRemaining : 180);
  }, [props.initialSecondsRemaining]);

  useEffect(() => {
    const id = setInterval(() => {
      setSec((prev: number) => {
        if (prev <= 1) {
          clearInterval(id);
          if (props.onExpired) props.onExpired();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [props.onExpired]);

  const handleStay = async () => {
    if (busy || sec <= 0) return;
    setBusy(true);
    try {
      if (props.onExtendSession) await props.onExtendSession();
      setSec(props.resetSeconds || 300);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="alert"
      style={{
        padding: '12px 16px',
        borderRadius: '6px',
        display: 'flex',
        justifyContent: 'space-between',
        backgroundColor: sec <= 30 ? '#fef2f2' : sec <= 120 ? '#fffbeb' : '#eff6ff',
        border: sec <= 30 ? '1px solid #ef4444' : sec <= 120 ? '1px solid #f59e0b' : '1px solid #3b82f6',
      }}
    >
      <div>
        {sec <= 0 ? (
          <span>Your session has expired.</span>
        ) : sec <= 30 ? (
          <strong>
            Urgent: {Math.floor(sec / 60) < 10 ? `0${Math.floor(sec / 60)}` : Math.floor(sec / 60)}:
            {sec % 60 < 10 ? `0${sec % 60}` : sec % 60} left!
          </strong>
        ) : (
          <span>
            Session timeout in{' '}
            {Math.floor(sec / 60) < 10 ? `0${Math.floor(sec / 60)}` : Math.floor(sec / 60)}:
            {sec % 60 < 10 ? `0${sec % 60}` : sec % 60}
          </span>
        )}
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button type="button" disabled={busy || props.isExtending || sec <= 0} onClick={handleStay}>
          {busy || props.isExtending ? 'Working...' : sec <= 30 ? 'Stay Signed In Now' : 'Extend Session'}
        </button>
        <button type="button" onClick={() => props.onSignOut && props.onSignOut()}>
          Sign Out
        </button>
      </div>
    </div>
  );
};
