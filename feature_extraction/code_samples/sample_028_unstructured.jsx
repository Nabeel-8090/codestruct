import React, { useEffect, useState } from 'react';

export default function LoginMfaCard(props) {
  const [mode, setMode] = useState('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [trustDevice, setTrustDevice] = useState(false);
  const [revealSecret, setRevealSecret] = useState(false);
  const [emailErr, setEmailErr] = useState('');
  const [passwordErr, setPasswordErr] = useState('');
  const [otpErr, setOtpErr] = useState('');
  const [bannerErr, setBannerErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (mode !== 'otp' || cooldown <= 0) return undefined;
    const id = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(id);
  }, [mode, cooldown]);

  const submitForm = async (e) => {
    e.preventDefault();
    setBannerErr('');
    if (mode === 'login') {
      let failed = false;
      const trimmedEmail = emailInput.trim();
      if (!trimmedEmail) {
        setEmailErr('Email address is required.');
        failed = true;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setEmailErr('Enter a valid email address.');
        failed = true;
      } else {
        setEmailErr('');
      }
      if (!passwordInput) {
        setPasswordErr('Password is required.');
        failed = true;
      } else if (passwordInput.length < 8) {
        setPasswordErr('Password must be at least 8 characters.');
        failed = true;
      } else if (!/[A-Z]/.test(passwordInput) || !/\d/.test(passwordInput)) {
        setPasswordErr('Include an uppercase letter and a number.');
        failed = true;
      } else {
        setPasswordErr('');
      }
      if (failed) return;
      setBusy(true);
      try {
        const res = props.onAuthenticate
          ? await props.onAuthenticate({ email: trimmedEmail, password: passwordInput, rememberDevice: trustDevice })
          : { mfaRequired: true };
        if (!res || res.mfaRequired !== false) {
          setMode('otp');
          setCooldown(30);
        }
      } catch (err) {
        setBannerErr(err && err.message ? err.message : 'Unable to sign in.');
      }
      setBusy(false);
    } else {
      const onlyDigits = otpInput.replace(/\D/g, '');
      if (!onlyDigits) {
        setOtpErr('Enter the 6-digit verification code.');
        return;
      }
      if (onlyDigits.length !== 6) {
        setOtpErr('Code must be exactly 6 digits.');
        return;
      }
      setOtpErr('');
      setBusy(true);
      try {
        if (props.onVerifyMfa) {
          await props.onVerifyMfa({ email: emailInput.trim(), code: onlyDigits, rememberDevice: trustDevice });
        }
      } catch (err) {
        setAttempts(attempts + 1);
        setBannerErr(attempts >= 2 ? 'Multiple failed checks. Request a new code.' : (err && err.message ? err.message : 'Verification failed.'));
      }
      setBusy(false);
    }
  };

  return (
    <div className="login-mfa-card">
      <h2>{mode === 'login' ? 'Account Sign In' : 'Two-Factor Check'}</h2>
      {bannerErr ? <div className="server-alert" role="alert">{bannerErr}</div> : null}
      <form onSubmit={submitForm} noValidate className="auth-form">
        {mode === 'login' ? (
          <div>
            <div className="form-field">
              <label htmlFor="login-email" className="field-label">Work Email</label>
              <div className="field-control">
                <input
                  id="login-email"
                  type="email"
                  value={emailInput}
                  className={emailErr ? 'field-input field-input-error' : 'field-input'}
                  onChange={(e) => { setEmailInput(e.target.value); if (emailErr) setEmailErr(''); }}
                />
              </div>
              {emailErr ? <p className="field-error" role="alert">{emailErr}</p> : null}
            </div>
            <div className="form-field">
              <label htmlFor="login-password" className="field-label">Password</label>
              <div className="field-control">
                <input
                  id="login-password"
                  type={revealSecret ? 'text' : 'password'}
                  value={passwordInput}
                  className={passwordErr ? 'field-input field-input-error' : 'field-input'}
                  onChange={(e) => { setPasswordInput(e.target.value); if (passwordErr) setPasswordErr(''); }}
                />
                <button type="button" className="toggle-secret-btn" onClick={() => setRevealSecret(!revealSecret)}>
                  {revealSecret ? 'Hide' : 'Show'}
                </button>
              </div>
              {passwordErr ? <p className="field-error" role="alert">{passwordErr}</p> : null}
            </div>
            <label className="checkbox-row">
              <input type="checkbox" checked={trustDevice} onChange={(e) => setTrustDevice(e.target.checked)} />
              <span>Trust this device for 30 days</span>
            </label>
            <button type="submit" className="submit-btn" disabled={busy}>{busy ? 'Signing in...' : 'Continue'}</button>
          </div>
        ) : (
          <div>
            <p className="mfa-subtitle">Enter the 6-digit code sent to {emailInput}</p>
            <div className="form-field">
              <label htmlFor="mfa-otp" className="field-label">Verification Code</label>
              <div className="field-control">
                <input
                  id="mfa-otp"
                  type="text"
                  value={otpInput}
                  className={otpErr ? 'field-input field-input-error' : 'field-input'}
                  onChange={(e) => { setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6)); if (otpErr) setOtpErr(''); }}
                />
              </div>
              {otpErr ? <p className="field-error" role="alert">{otpErr}</p> : null}
            </div>
            <div className="mfa-actions">
              <button type="button" className="link-btn" disabled={cooldown > 0} onClick={() => { setCooldown(30); if (props.onResendCode) props.onResendCode(emailInput.trim()); }}>
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
              </button>
              <button type="button" className="link-btn" onClick={() => { setMode('login'); setOtpInput(''); setOtpErr(''); setBannerErr(''); }}>
                Use another account
              </button>
            </div>
            <button type="submit" className="submit-btn" disabled={busy}>{busy ? 'Verifying...' : 'Verify & Sign In'}</button>
          </div>
        )}
      </form>
    </div>
  );
}
