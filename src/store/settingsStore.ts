import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../lib/supabase';

export interface Settings {
  darkMode: boolean;
  accentColor: string;
  defaultList: string;
  showCompleted: boolean;
  weekStart: 0 | 1;
  pomo: { focus: number; short: number; long: number; sessions: number };
}

interface SettingsState {
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  updatePomoSettings: (patch: Partial<Settings['pomo']>) => void;
  setDarkMode: (val: boolean) => void;
  setAccentColor: (color: string) => void;
  fetchSettings: () => Promise<void>;
  _syncToSupabase: () => void;
}

/** Debounce timer for Supabase writes */
let syncTimer: ReturnType<typeof setTimeout> | null = null;

/** Push current settings to the user_settings table */
async function pushSettingsToDb(settings: Settings) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const row = {
    user_id: user.id,
    dark_mode: settings.darkMode,
    accent_color: settings.accentColor,
    default_list: settings.defaultList,
    show_completed: settings.showCompleted,
    week_start: settings.weekStart,
    pomo_focus: settings.pomo.focus,
    pomo_short: settings.pomo.short,
    pomo_long: settings.pomo.long,
    pomo_sessions: settings.pomo.sessions,
  };

  const { error } = await supabase.from('user_settings').upsert(row, { onConflict: 'user_id' });
  if (error) console.error('Failed to sync settings:', error.message);
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: {
        darkMode: false,
        accentColor: '#FD5553',
        defaultList: 'inbox',
        showCompleted: true,
        weekStart: 0,
        pomo: { focus: 25, short: 5, long: 15, sessions: 4 },
      },

      fetchSettings: async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          // PGRST116 = no rows returned — that's fine, we'll use defaults
          console.error('Failed to fetch settings:', error.message);
          return;
        }

        if (data) {
          const s: Settings = {
            darkMode: data.dark_mode ?? false,
            accentColor: data.accent_color ?? '#FD5553',
            defaultList: data.default_list ?? 'inbox',
            showCompleted: data.show_completed ?? true,
            weekStart: (data.week_start as 0 | 1) ?? 0,
            pomo: {
              focus: data.pomo_focus ?? 25,
              short: data.pomo_short ?? 5,
              long: data.pomo_long ?? 15,
              sessions: data.pomo_sessions ?? 4,
            },
          };
          set({ settings: s });
          // Apply theme immediately
          document.documentElement.classList.toggle('dark', s.darkMode);
          document.documentElement.style.setProperty('--accent', s.accentColor);
          document.documentElement.style.setProperty('--accent-light', s.accentColor + '1A');
        } else {
          // No settings row yet — create one with defaults
          pushSettingsToDb(get().settings);
        }
      },

      _syncToSupabase: () => {
        if (syncTimer) clearTimeout(syncTimer);
        syncTimer = setTimeout(() => {
          pushSettingsToDb(get().settings);
        }, 800); // debounce 800ms
      },

      updateSettings: (patch) => {
        set((s) => ({ settings: { ...s.settings, ...patch } }));
        get()._syncToSupabase();
      },

      updatePomoSettings: (patch) => {
        set((s) => ({
          settings: { ...s.settings, pomo: { ...s.settings.pomo, ...patch } },
        }));
        get()._syncToSupabase();
      },

      setDarkMode: (val) => {
        document.documentElement.classList.toggle('dark', val);
        set((s) => ({ settings: { ...s.settings, darkMode: val } }));
        get()._syncToSupabase();
      },

      setAccentColor: (color) => {
        document.documentElement.style.setProperty('--accent', color);
        document.documentElement.style.setProperty('--accent-light', color + '1A');
        set((s) => ({ settings: { ...s.settings, accentColor: color } }));
        get()._syncToSupabase();
      },
    }),
    { name: 'settings-store' } // Keep localStorage as fast cache; Supabase is source of truth on login
  )
);
