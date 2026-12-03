// ---------------------------------------------------------------------------
// ForgotPassword.jsx — the "I can't get in" route (API mode only).
//
// Two steps in one component, because they are one task:
//
//   'request'  type your email      → a code is sent
//   'reset'    type code + new password → password changed
//
// Keeping both here means the email typed in step one carries into step
// two, so nobody has to type it twice and nobody can mistype it the second
// time.
//
// WHY A CODE, NOT A LINK?
// A reset link in an email is a password in disguise: anyone who sees the
// email, or a proxy that fetches links to scan them, can use it. A short
// code that expires in five minutes, is single-use and attempt-limited is
// the same protection with less to leak.
// ---------------------------------------------------------------------------
import React, { useState, useRef, useEffect } from 'react';
import Button from './Button.jsx';
import Icon from './Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Mirrors the server's rule. The server is what enforces it.
function checkNewPassword(value) {
  if (!value) return 'Password is required.';
  if (!/^\d+$/.test(value)) return 'Password must contain numbers only.';
  if (value.length < 8) return 'Password must be at least 8 digits.';
  return '';
}

export default function ForgotPassword({ onDone, onCancel }) {
  const { requestPasswordReset, submitPasswordReset, error, notice, clearMessages } = useAuth();

  const [step, setStep] = useState('request');   // 'request' | 'reset'
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const firstField = useRef(null);

  // Move the cursor to whichever field matters now.
  useEffect(() => { firstField.current?.focus(); }, [step]);

  const handleRequest = async (e) => {
    e.preventDefault();
    if (!email.trim()) { setErrors({ email: 'Enter your email address.' }); return; }

    setBusy(true);
    const result = await requestPasswordReset(email.trim());
    setBusy(false);

    // Step two opens either way. The server answers the same whether or not
    // the account exists, so stopping here on "no such account" would give
    // away exactly what that vagueness is protecting.
    if (result.ok) { setErrors({}); setStep('reset'); }
  };

  const handleReset = async (e) => {
    e.preventDefault();

    const found = {};
    if (!/^\d{6}$/.test(code)) found.code = 'Enter the 6-digit code from your email.';
    const passwordError = checkNewPassword(password);
    if (passwordError) found.password = passwordError;
    if (password !== confirmPassword) found.confirmPassword = 'Passwords do not match.';

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    const result = await submitPasswordReset({
      email: email.trim(), code, password, confirmPassword,
    });
    setBusy(false);

    if (result.ok) onDone();
    else if (result.fieldErrors) setErrors(result.fieldErrors);
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark brand-mark-lg">T</div>
          <h1 className="auth-title">
            {step === 'request' ? 'Forgot your password?' : 'Choose a new password'}
          </h1>
          <p className="auth-sub">
            {step === 'request'
              ? 'We will email you a 6-digit code.'
              : <>Enter the code sent to <strong>{email}</strong></>}
          </p>
        </div>

        {error && (
          <div className="auth-msg auth-msg-error"><Icon name="alert" size={15} />{error}</div>
        )}
        {notice && !error && (
          <div className="auth-msg auth-msg-ok"><Icon name="check" size={15} />{notice}</div>
        )}

        {step === 'request' ? (
          <form className="auth-form" onSubmit={handleRequest} noValidate>
            <div className="field">
              <label className="field-label" htmlFor="fp-email">Email</label>
              <input
                id="fp-email" ref={firstField} type="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                value={email} autoComplete="email" placeholder="you@example.com"
                onChange={(e) => { setEmail(e.target.value); clearMessages(); setErrors({}); }}
                disabled={busy}
              />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <Button type="submit" variant="primary" className="auth-submit" disabled={busy}>
              {busy ? 'Sending…' : 'Send reset code'}
            </Button>

            <div className="auth-links">
              <button type="button" className="link-btn" onClick={onCancel} disabled={busy}>
                Back to sign in
              </button>
            </div>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleReset} noValidate>
            <div className="field">
              <label className="field-label" htmlFor="fp-code">Reset code</label>
              <input
                id="fp-code" ref={firstField}
                className={`input otp-input ${errors.code ? 'input-error' : ''}`}
                value={code} placeholder="000000" inputMode="numeric"
                autoComplete="one-time-code" maxLength={6}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  clearMessages();
                }}
                disabled={busy}
              />
              {errors.code
                ? <p className="field-error">{errors.code}</p>
                : <p className="field-hint">The code expires 5 minutes after it was sent.</p>}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="fp-password">New password</label>
              <input
                id="fp-password" type="password"
                className={`input ${errors.password ? 'input-error' : ''}`}
                value={password} placeholder="••••••••"
                autoComplete="new-password" inputMode="numeric"
                onChange={(e) => { setPassword(e.target.value); clearMessages(); }}
                disabled={busy}
              />
              {errors.password
                ? <p className="field-error">{errors.password}</p>
                : <p className="field-hint">Numbers only, at least 8 digits.</p>}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="fp-confirm">Confirm new password</label>
              <input
                id="fp-confirm" type="password"
                className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                value={confirmPassword} placeholder="••••••••"
                autoComplete="new-password" inputMode="numeric"
                onChange={(e) => { setConfirmPassword(e.target.value); clearMessages(); }}
                disabled={busy}
              />
              {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
            </div>

            <Button type="submit" variant="primary" className="auth-submit" disabled={busy}>
              {busy ? 'Changing password…' : 'Change password'}
            </Button>

            <div className="auth-links">
              <button
                type="button" className="link-btn" disabled={busy}
                onClick={() => { setStep('request'); setCode(''); clearMessages(); setErrors({}); }}
              >
                Send another code
              </button>
              <button type="button" className="link-btn" onClick={onCancel} disabled={busy}>
                Back to sign in
              </button>
            </div>
          </form>
        )}
      </div>

      <p className="foot-note">
        Check your spam folder if the email hasn't arrived after a minute.
      </p>
    </div>
  );
}
