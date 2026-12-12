import React, { useEffect, useRef, useState } from 'react';

export function ConfirmDialog(props) {
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [hoveredBtn, setHoveredBtn] = useState(null);
  const cancelRef = useRef(null);
  const openFlag = Boolean(props.isOpen);

  useEffect(() => {
    if (!openFlag) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (cancelRef.current) {
      cancelRef.current.focus();
    }
    setErrMsg('');
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (!busy && props.onClose) {
          props.onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [openFlag, busy, props.onClose]);

  if (!openFlag) {
    return null;
  }

  return (
    <div
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (props.closeOnBackdrop !== false && !busy && props.onClose) {
            props.onClose();
          }
        }
      }}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(17, 24, 39, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 50,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title-node"
        aria-describedby={props.description ? 'modal-desc-node' : undefined}
        style={{
          width: '100%',
          maxWidth: '440px',
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          overflow: 'hidden',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid #e5e7eb',
            backgroundColor: props.tone === 'danger' ? '#fef2f2' : props.tone === 'warning' ? '#fffbeb' : '#eff6ff',
          }}
        >
          <h2 id="modal-title-node" style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#111827' }}>
            {props.title || 'Confirm action'}
          </h2>
          <button
            type="button"
            disabled={busy}
            aria-label="Close dialog"
            onClick={() => {
              if (!busy && props.onClose) props.onClose();
            }}
            style={{ background: 'transparent', border: 'none', fontSize: '18px', cursor: busy ? 'not-allowed' : 'pointer', color: '#4b5563' }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: '18px 20px', color: '#374151', fontSize: '14px', lineHeight: 1.5 }}>
          {props.description ? (
            <p id="modal-desc-node" style={{ margin: 0 }}>
              {props.description}
            </p>
          ) : null}
          {errMsg ? (
            <p role="alert" style={{ marginTop: '12px', marginBottom: 0, color: '#b91c1c', backgroundColor: '#fef2f2', padding: '8px 10px', borderRadius: '6px' }}>
              {errMsg}
            </p>
          ) : null}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', padding: '14px 20px', borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
          <button
            ref={cancelRef}
            type="button"
            disabled={busy}
            onMouseEnter={() => setHoveredBtn('cancel')}
            onMouseLeave={() => setHoveredBtn(null)}
            onClick={() => {
              if (!busy && props.onClose) props.onClose();
            }}
            style={{
              padding: '8px 14px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              backgroundColor: hoveredBtn === 'cancel' ? '#f3f4f6' : '#ffffff',
              color: '#374151',
              cursor: busy ? 'not-allowed' : 'pointer',
            }}
          >
            {props.cancelLabel || 'Cancel'}
          </button>
          <button
            type="button"
            disabled={busy}
            aria-busy={busy}
            onMouseEnter={() => setHoveredBtn('confirm')}
            onMouseLeave={() => setHoveredBtn(null)}
            onClick={async () => {
              setBusy(true);
              setErrMsg('');
              try {
                if (props.onConfirm) {
                  await props.onConfirm();
                }
                if (props.onClose) {
                  props.onClose();
                }
              } catch (error) {
                setErrMsg(error && error.message ? error.message : 'Unable to complete the request.');
              } finally {
                setBusy(false);
              }
            }}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: props.tone === 'danger' ? (hoveredBtn === 'confirm' ? '#b91c1c' : '#dc2626') : props.tone === 'warning' ? (hoveredBtn === 'confirm' ? '#b45309' : '#d97706') : hoveredBtn === 'confirm' ? '#1d4ed8' : '#2563eb',
              color: '#ffffff',
              opacity: busy ? 0.7 : 1,
              cursor: busy ? 'wait' : 'pointer',
            }}
          >
            {busy ? 'Processing...' : props.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
