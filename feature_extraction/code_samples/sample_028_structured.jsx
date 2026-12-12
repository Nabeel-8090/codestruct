import React, { useEffect, useState } from 'react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 30;

function validateEmail(email) {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  return EMAIL_PATTERN.test(trimmed) ? '' : 'Enter a valid email address.';
}

function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < MIN_PASSWORD_LENGTH) return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (!/[A-Z]/.test(password) || !/\d/.test(password)) return 'Include an uppercase letter and a number.';
  return '';
}

function validateOtpCode(code) {
  const digits = code.replace(/\D/g, '');
  if (!digits) return 'Enter the 6-digit verification code.';
  return digits.length === OTP_LENGTH ? '' : `Code must be exactly ${OTP_LENGTH} digits.`;
}

function useResendTimer(isActive) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  useEffect(() => {
    if (!isActive || secondsLeft <= 0) return undefined;
    const timerId = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timerId);
  }, [isActive, secondsLeft]);
  return { secondsLeft, startCooldown: () => setSecondsLeft(RESEND_COOLDOWN_SECONDS) };
}

function FormField({ id, label, type = 'text', value, error, onChange, trailing }) {
  return (
    <div className="form-field">
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="field-control">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          className={error ? 'field-input field-input-error' : 'field-input'}
        />
        {trailing}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}

function CredentialsForm({ values, errors, showPassword, isSubmitting, onFieldChange, onTogglePassword, onSubmit }) {
  return (
    <form onSubmit={onSubmit} noValidate className="auth-form">
      <FormField id="login-email" label="Work Email" type="email" value={values.email} error={errors.email} onChange={(v) => onFieldChange('email', v)} />
      <FormField
        id="login-password"
        label="Password"
        type={showPassword ? 'text' : 'password'}
        value={values.password}
        error={errors.password}
        onChange={(v) => onFieldChange('password', v)}
        trailing={<button type="button" className="toggle-secret-btn" onClick={onTogglePassword}>{showPassword ? 'Hide' : 'Show'}</button>}
      />
      <label className="checkbox-row">
        <input type="checkbox" checked={values.rememberDevice} onChange={(e) => onFieldChange('rememberDevice', e.target.checked)} />
        <span>Trust this device for 30 days</span>
      </label>
      <button type="submit" className="submit-btn" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Continue'}</button>
    </form>
  );
}

function MfaVerificationForm({ email, otpCode, error, secondsLeft, isSubmitting, onOtpChange, onResend, onBack, onSubmit }) {
  return (
    <form onSubmit={onSubmit} noValidate className="auth-form">
      <p className="mfa-subtitle">Enter the 6-digit code sent to {email}</p>
      <FormField id="mfa-otp" label="Verification Code" value={otpCode} error={error} onChange={(val) => onOtpChange(val.replace(/\D/g, '').slice(0, OTP_LENGTH))} />
      <div className="mfa-actions">
        <button type="button" className="link-btn" onClick={onResend} disabled={secondsLeft > 0}>
          {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Resend code'}
        </button>
        <button type="button" className="link-btn" onClick={onBack}>Use another account</button>
      </div>
      <button type="submit" className="submit-btn" disabled={isSubmitting}>{isSubmitting ? 'Verifying...' : 'Verify & Sign In'}</button>
    </form>
  );
}

export default function LoginMfaCard({ onAuthenticate, onVerifyMfa, onResendCode }) {
  const [step, setStep] = useState('credentials');
  const [values, setValues] = useState({ email: '', password: '', rememberDevice: false });
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '', otp: '', server: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { secondsLeft, startCooldown } = useResendTimer(step === 'mfa');

  const handleFieldChange = (field, nextValue) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setErrors((prev) => ({ ...prev, [field]: '', server: '' }));
  };

  const handleCredentialsSubmit = async (event) => {
    event.preventDefault();
    const emailError = validateEmail(values.email);
    const passwordError = validatePassword(values.password);
    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError, otp: '', server: '' });
      return;
    }
    setIsSubmitting(true);
    try {
      const res = onAuthenticate ? await onAuthenticate({ ...values, email: values.email.trim() }) : { mfaRequired: true };
      if (res?.mfaRequired !== false) { setStep('mfa'); startCooldown(); }
    } catch (err) {
      setErrors((prev) => ({ ...prev, server: err?.message || 'Unable to sign in.' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMfaSubmit = async (event) => {
    event.preventDefault();
    const otpError = validateOtpCode(otpCode);
    if (otpError) { setErrors((prev) => ({ ...prev, otp: otpError, server: '' })); return; }
    setIsSubmitting(true);
    try {
      if (onVerifyMfa) await onVerifyMfa({ email: values.email.trim(), code: otpCode, rememberDevice: values.rememberDevice });
    } catch (err) {
      setErrors((prev) => ({ ...prev, server: err?.message || 'Verification failed.' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="login-mfa-card">
      <h2 className="card-heading">{step === 'credentials' ? 'Account Sign In' : 'Two-Factor Check'}</h2>
      {errors.server && <div className="server-alert" role="alert">{errors.server}</div>}
      {step === 'credentials' ? (
        <CredentialsForm
          values={values}
          errors={errors}
          showPassword={showPassword}
          isSubmitting={isSubmitting}
          onFieldChange={handleFieldChange}
          onTogglePassword={() => setShowPassword((prev) => !prev)}
          onSubmit={handleCredentialsSubmit}
        />
      ) : (
        <MfaVerificationForm
          email={values.email}
          otpCode={otpCode}
          error={errors.otp}
          secondsLeft={secondsLeft}
          isSubmitting={isSubmitting}
          onOtpChange={(val) => { setOtpCode(val); setErrors((prev) => ({ ...prev, otp: '', server: '' })); }}
          onResend={() => { startCooldown(); if (onResendCode) onResendCode(values.email.trim()); }}
          onBack={() => { setStep('credentials'); setOtpCode(''); setErrors({ email: '', password: '', otp: '', server: '' }); }}
          onSubmit={handleMfaSubmit}
        />
      )}
    </section>
  );
}
