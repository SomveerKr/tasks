import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmationSent, setConfirmationSent] = useState(false);
  const { register, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Name is required';
    if (!email.includes('@')) e.email = 'Enter a valid email';
    if (password.length < 8) e.password = 'Min 8 characters';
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
      await register(name, email, password);
      // If the user is now authenticated (email confirmation disabled),
      // navigate to dashboard
      const user = useAuthStore.getState().user;
      if (user) {
        navigate('/');
      } else {
        // Email confirmation is required — show the confirmation message
        setConfirmationSent(true);
      }
    } catch {
      // Error is already set in the store by register()
    }
  };

  if (confirmationSent) {
    return (
      <div style={{ textAlign: 'center' }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'center', color: 'var(--accent)' }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </div>
        <h1 className="auth-title">Check your email</h1>
        <p className="auth-subtitle" style={{ maxWidth: 340 }}>
          We've sent a confirmation link to <strong>{email}</strong>. Click it to activate your account, then come back to sign in.
        </p>
        <Link to="/auth/login" className="auth-link" style={{ marginTop: 24, display: 'inline-block', fontSize: 14 }}>
          ← Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="auth-title">Create account</h1>
      <p className="auth-subtitle">Start your productivity journey</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label className="auth-label">Full name</label>
          <input className={`auth-input ${errors.name ? 'error' : ''}`} type="text" placeholder="Your name"
            value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          {errors.name && <span className="auth-error">{errors.name}</span>}
        </div>

        <div className="auth-field">
          <label className="auth-label">Email address</label>
          <input className={`auth-input ${errors.email ? 'error' : ''}`} type="email" placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <span className="auth-error">{errors.email}</span>}
        </div>

        <div className="auth-field">
          <label className="auth-label">Password</label>
          <input className={`auth-input ${errors.password ? 'error' : ''}`} type="password" placeholder="Min 8 chars, 1 number"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <span className="auth-error">{errors.password}</span>}
        </div>

        <div className="auth-field">
          <label className="auth-label">Confirm password</label>
          <input className={`auth-input ${errors.confirm ? 'error' : ''}`} type="password" placeholder="Repeat password"
            value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          {errors.confirm && <span className="auth-error">{errors.confirm}</span>}
        </div>

        {error && (
          <div style={{ background: '#FD55531A', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--accent)' }}>{error}</div>
        )}

        <button className="auth-submit-btn" type="submit" disabled={isLoading}>
          {isLoading ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
              Creating account…
            </span>
          ) : 'Create Account'}
        </button>
      </form>

      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 12, textAlign: 'center' }}>
        By signing up, you agree to our Terms of Service and Privacy Policy.
      </p>
      <p className="auth-footer-text">
        Already have an account? <Link to="/auth/login" className="auth-link">Sign in</Link>
      </p>
    </>
  );
}
