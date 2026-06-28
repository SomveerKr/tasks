import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore, useSettingsStore, useSoundStore, useTaskStore, useListStore, useTagStore } from './store';
import { supabase } from './lib/supabase';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import DashboardPage from './pages/DashboardPage';
import CalendarPage from './pages/CalendarPage';
import ReportsPage from './pages/ReportsPage';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import ForgotPage from './pages/auth/ForgotPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import ToastContainer from './components/shared/Toast';
import { SoundEngine } from './lib/soundEngine';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  if (!initialized) return null; // Still checking session
  if (!user) return <Navigate to="/auth/login" replace />;
  return <>{children}</>;
}

/** Load all user data from Supabase after authentication */
async function loadUserData() {
  await Promise.all([
    useTaskStore.getState().fetchTasks(),
    useListStore.getState().fetchLists(),
    useTagStore.getState().fetchTags(),
    useSettingsStore.getState().fetchSettings(),
    useSoundStore.getState().fetchSoundSettings(),
  ]);
}

/** Clear all stores on logout */
function clearUserData() {
  useTaskStore.getState().clearTasks();
  useListStore.getState().clearLists();
  useTagStore.getState().clearTags();
}

export default function App() {
  const { settings } = useSettingsStore();
  const soundSettings = useSoundStore();
  const initialized = useAuthStore((s) => s.initialized);
  const [sessionLoading, setSessionLoading] = useState(true);

  useEffect(() => {
    // 1. Check existing session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      useAuthStore.getState()._setFromSession(session);
      if (session) {
        loadUserData().finally(() => setSessionLoading(false));
      } else {
        setSessionLoading(false);
      }
    });

    // 2. Listen for auth state changes (login, logout, token refresh, multi-tab)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        useAuthStore.getState()._setFromSession(session);

        if (event === 'SIGNED_IN' && session) {
          await loadUserData();
        }
        if (event === 'SIGNED_OUT') {
          clearUserData();
        }
        if (event === 'PASSWORD_RECOVERY' && session) {
          // User clicked the reset link in their email — redirect to reset form
          window.location.href = '/auth/reset-password';
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    // Apply persisted theme on mount
    document.documentElement.classList.toggle('dark', settings.darkMode);
    document.documentElement.style.setProperty('--accent', settings.accentColor);
    document.documentElement.style.setProperty('--accent-light', settings.accentColor + '1A');

    // Sync persisted volume/sound settings into the engine
    SoundEngine.init({
      alarmVolume: soundSettings.alarmVolume,
      bgmVolume: soundSettings.bgmVolume,
      taskCompleteSound: soundSettings.taskCompleteSound,
    });
  }, []);

  // Show a loading state while we check for an existing Supabase session
  if (sessionLoading || !initialized) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'var(--bg-main, #fff)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
          <p style={{ marginTop: 16, color: 'var(--text-muted, #999)', fontSize: 14 }}>Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthLayout />}>
          <Route index element={<Navigate to="login" replace />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
          <Route path="forgot" element={<ForgotPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
        </Route>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="reports" element={<ReportsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
}
