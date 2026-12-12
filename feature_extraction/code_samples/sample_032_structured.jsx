import React, { useEffect, useRef, useState } from 'react';

const TONE_CONFIG = {
  danger: { accent: '#dc2626', accentBg: '#fef2f2', buttonBg: '#dc2626', buttonText: '#ffffff' },
  warning: { accent: '#d97706', accentBg: '#fffbeb', buttonBg: '#d97706', buttonText: '#ffffff' },
  neutral: { accent: '#2563eb', accentBg: '#eff6ff', buttonBg: '#2563eb', buttonText: '#ffffff' },
};

function useEscapeAndScrollLock(isOpen, isBusy, onClose) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isBusy) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isBusy, onClose]);
}

function DialogHeader({ title, tone, isBusy, onClose }) {
  const palette = TONE_CONFIG[tone] || TONE_CONFIG.neutral;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid #e5e7eb', backgroundColor: palette.accentBg }}>
      <h2 id="dialog-heading" style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#111827' }}>
        {title}
      </h2>
      <button
        type="button"
        onClick={onClose}
        disabled={isBusy}
        aria-label="Close dialog"
        style={{ background: 'transparent', border: 'none', fontSize: '18px', cursor: isBusy ? 'not-allowed' : 'pointer', color: '#4b5563' }}
      >
        ×
      </button>
    </div>
  );
}

function DialogActions({ confirmLabel, cancelLabel, tone, isBusy, onCancel, onConfirm, cancelRef }) {
  const palette = TONE_CONFIG[tone] || TONE_CONFIG.neutral;
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', padding: '14px 20px', borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
      <button
        ref={cancelRef}
        type="button"
        onClick={onCancel}
        disabled={isBusy}
        style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', color: '#374151', cursor: isBusy ? 'not-allowed' : 'pointer' }}
      >
        {cancelLabel}
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={isBusy}
        aria-busy={isBusy}
        style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: palette.buttonBg, color: palette.buttonText, opacity: isBusy ? 0.7 : 1, cursor: isBusy ? 'wait' : 'pointer' }}
      >
        {isBusy ? 'Processing...' : confirmLabel}
      </button>
    </div>
  );
}

export function ConfirmDialog({
  isOpen,
  title = 'Confirm action',
  description = '',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'neutral',
  closeOnBackdrop = true,
  onConfirm,
  onClose,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const cancelButtonRef = useRef(null);

  useEscapeAndScrollLock(isOpen, isSubmitting, onClose);

  useEffect(() => {
    if (isOpen && cancelButtonRef.current) {
      cancelButtonRef.current.focus();
      setErrorMessage('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleConfirm() {
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setErrorMessage(err?.message || 'Unable to complete the request.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget && closeOnBackdrop && !isSubmitting) {
      onClose();
    }
  }

  return (
    <div
      role="presentation"
      onClick={handleBackdropClick}
      style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(17, 24, 39, 0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 50 }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-heading"
        aria-describedby={description ? 'dialog-desc' : undefined}
        style={{ width: '100%', maxWidth: '440px', backgroundColor: '#ffffff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)' }}
      >
        <DialogHeader title={title} tone={tone} isBusy={isSubmitting} onClose={onClose} />
        <div style={{ padding: '18px 20px', color: '#374151', fontSize: '14px', lineHeight: 1.5 }}>
          {description && <p id="dialog-desc" style={{ margin: 0 }}>{description}</p>}
          {errorMessage && (
            <p role="alert" style={{ marginTop: '12px', marginBottom: 0, color: '#b91c1c', backgroundColor: '#fef2f2', padding: '8px 10px', borderRadius: '6px' }}>
              {errorMessage}
            </p>
          )}
        </div>
        <DialogActions
          confirmLabel={confirmLabel}
          cancelLabel={cancelLabel}
          tone={tone}
          isBusy={isSubmitting}
          onCancel={onClose}
          onConfirm={handleConfirm}
          cancelRef={cancelButtonRef}
        />
      </div>
    </div>
  );
}
