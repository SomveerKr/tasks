import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store';

export default function ForgotPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const { forgotPassword, isLoading, error } = useAuthStore();

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!email.includes('@')) return;
    try {
      await forgotPassword(email);
      setSent(true);
    } catch {
      // Error is set in the store
    }
  };

  if (sent) {
    return (
      <div style={{ textAlign: 'center' }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'center', color: 'var(--accent)' }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </div>
        <h1 className="auth-title">Check your inbox</h1>
        <p className="auth-subtitle" style={{ maxWidth: 320 }}>
          We've sent a password reset link to <strong>{email}</strong>
        </p>
        <Link to="/auth/login" className="auth-link" style={{ marginTop: 24, display: 'inline-block', fontSize: 14 }}>
          ← Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="auth-title">Forgot password?</h1>
      <p className="auth-subtitle">Enter your email and we'll send you a reset link</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label className="auth-label">Email address</label>
          <input
            className="auth-input"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
          />
        </div>

        {error && (
          <div style={{ background: '#FD55531A', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--accent)' }}>
            {error}
          </div>
        )}

        <button className="auth-submit-btn" type="submit" disabled={isLoading || !email.includes('@')}>
          {isLoading ? 'Sending…' : 'Send Reset Link'}
        </button>
      </form>

      <p className="auth-footer-text">
        <Link to="/auth/login" className="auth-link">← Back to sign in</Link>
      </p>
    </>
  );
}
