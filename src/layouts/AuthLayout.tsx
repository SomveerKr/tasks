import React from 'react';
import { Outlet } from 'react-router-dom';
import { FaCheckCircle, FaStopwatch, FaChartBar, FaMusic } from 'react-icons/fa';

const FEATURES: { icon: React.ReactNode; text: string }[] = [
  { icon: <FaCheckCircle size={16} />, text: 'Smart task lists with priorities' },
  { icon: <FaStopwatch size={16} />,   text: 'Built-in Pomodoro timer' },
  { icon: <FaChartBar size={16} />,    text: 'Detailed analytics & reports' },
  { icon: <FaMusic size={16} />,       text: 'White noise & focus sounds' },
];

export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <div className="auth-brand">
        <div className="auth-brand-logo">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="8" height="8" rx="2" fill="#FD5553"/>
            <rect x="13" y="3" width="8" height="8" rx="2" fill="#FD5553" opacity="0.6"/>
            <rect x="3" y="13" width="8" height="8" rx="2" fill="#FD5553" opacity="0.6"/>
            <rect x="13" y="13" width="8" height="8" rx="2" fill="#FD5553" opacity="0.3"/>
          </svg>
          <span className="auth-brand-name">Tasks</span>
        </div>
        <p className="auth-brand-tagline">
          Your focused productivity companion. Manage tasks, build habits, and track your progress.
        </p>
        <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {FEATURES.map((f) => (
            <div key={f.text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ color: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center' }}>{f.icon}</span>
              <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14 }}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="auth-panel">
        <Outlet />
      </div>
    </div>
  );
}
