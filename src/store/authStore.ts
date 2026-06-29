import { create } from 'zustand';
import { User } from '../types/auth.types';
import { supabase } from '../lib/supabase';
import type { Session, AuthError } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  initialized: boolean; // true once we've checked the session on mount

  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (newPassword: string) => Promise<void>;
  clearError: () => void;
  updateUser: (patch: Partial<User>) => void;

  // Internal — called from App.tsx on mount and auth state changes
  _setFromSession: (session: Session | null) => void;
  _setInitialized: () => void;
}

/** Map a Supabase auth user to our app User type */
function mapUser(supaUser: { id: string; email?: string; user_metadata?: Record<string, unknown>; created_at?: string }): User {
  return {
    id: supaUser.id,
    name: (supaUser.user_metadata?.name as string) ?? supaUser.email?.split('@')[0] ?? 'User',
    email: supaUser.email ?? '',
    avatarUrl: (supaUser.user_metadata?.avatar_url as string) ?? undefined,
    createdAt: supaUser.created_at ?? new Date().toISOString(),
  };
}

/** Format Supabase auth errors into user-friendly messages */
function friendlyError(err: AuthError): string {
  const msg = err.message?.toLowerCase() ?? '';
  if (msg.includes('invalid login credentials')) return 'Invalid email or password.';
  if (msg.includes('email not confirmed')) return 'Please confirm your email before signing in.';
  if (msg.includes('user already registered')) return 'An account with this email already exists.';
  if (msg.includes('password')) return err.message;
  return err.message || 'An unexpected error occurred.';
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,
  initialized: false,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      set({ isLoading: false, error: friendlyError(error) });
      throw error;
    }
    set({
      user: data.user ? mapUser(data.user) : null,
      token: data.session?.access_token ?? null,
      isLoading: false,
    });
  },

  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) {
      set({ isLoading: false, error: friendlyError(error) });
      throw error;
    }
    // If email confirmation is required, data.session will be null
    if (data.session) {
      set({
        user: data.user ? mapUser(data.user) : null,
        token: data.session.access_token,
        isLoading: false,
      });
    } else {
      // User needs to confirm email — stay on auth page
      set({ isLoading: false });
    }
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, token: null });
  },

  forgotPassword: async (email) => {
    set({ isLoading: true, error: null });
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    if (error) {
      set({ isLoading: false, error: friendlyError(error) });
      throw error;
    }
    set({ isLoading: false });
  },

  resetPassword: async (newPassword) => {
    set({ isLoading: true, error: null });
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      set({ isLoading: false, error: friendlyError(error) });
      throw error;
    }
    set({ isLoading: false });
  },

  clearError: () => set({ error: null }),

  updateUser: (patch) =>
    set((s) => ({ user: s.user ? { ...s.user, ...patch } : s.user })),

  _setFromSession: (session) => {
    if (session?.user) {
      set({
        user: mapUser(session.user),
        token: session.access_token,
        initialized: true,
      });
    } else {
      set({ user: null, token: null, initialized: true });
    }
  },

  _setInitialized: () => set({ initialized: true }),
}));
