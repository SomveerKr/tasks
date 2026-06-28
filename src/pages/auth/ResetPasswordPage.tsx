import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const { resetPassword, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const validate = () => {
    const e: Record<string, string> = {};
    if (password.length < 8) e.password = 'Minimum 8 characters';
    if (!/\d/.test(password)) e.password = 'Include at least one number';
    if (password !== confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    clearError();
    if (!validate()) return;
    try {
      await resetPassword(password);
      setSuccess(true);
      // Auto-redirect to dashboard after 3 seconds
      setTimeout(() => navigate('/'), 3000);
    } catch {
      // Error is set in the store
    }
  };

  if (success) {
    return (
      <div style={{ textAlign: 'center' }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'center', color: '#34C759' }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <h1 className="auth-title">Password updated!</h1>
        <p className="auth-subtitle" style={{ maxWidth: 320 }}>
          Your password has been successfully reset. Redirecting you to the dashboard…
        </p>
        <Link to="/" className="auth-link" style={{ marginTop: 24, display: 'inline-block', fontSize: 14 }}>
          Go to dashboard →
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="auth-title">Reset your password</h1>
      <p className="auth-subtitle">Enter your new password below</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label className="auth-label">New password</label>
          <input
            className={`auth-input ${errors.password ? 'error' : ''}`}
            type="password"
            placeholder="Min 8 chars, 1 number"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            autoFocus
          />
          {errors.password && <span className="auth-error">{errors.password}</span>}
        </div>

        <div className="auth-field">
          <label className="auth-label">Confirm new password</label>
          <input
            className={`auth-input ${errors.confirm ? 'error' : ''}`}
            type="password"
            placeholder="Repeat new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
          />
          {errors.confirm && <span className="auth-error">{errors.confirm}</span>}
        </div>

        {error && (
          <div style={{ background: '#FD55531A', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--accent)' }}>
            {error}
          </div>
        )}

        <button className="auth-submit-btn" type="submit" disabled={isLoading}>
          {isLoading ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
              Updating…
            </span>
          ) : 'Update Password'}
        </button>
      </form>

      <p className="auth-footer-text">
        <Link to="/auth/login" className="auth-link">← Back to sign in</Link>
      </p>
    </>
  );
}
