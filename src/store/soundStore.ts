import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../lib/supabase';

interface SoundSettings {
  alarmSound: string;
  alarmVolume: number;
  bgmId: string;
  bgmVolume: number;
  taskCompleteSound: boolean;
}

interface SoundState extends SoundSettings {
  update: (patch: Partial<SoundSettings>) => void;
  fetchSoundSettings: () => Promise<void>;
  _syncToSupabase: () => void;
}

/** Debounce timer */
let syncTimer: ReturnType<typeof setTimeout> | null = null;

async function pushSoundToDb(s: SoundSettings) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase.from('user_settings').upsert(
    {
      user_id: user.id,
      alarm_sound: s.alarmSound,
      alarm_volume: s.alarmVolume,
      bgm_id: s.bgmId,
      bgm_volume: s.bgmVolume,
      task_complete_sound: s.taskCompleteSound,
    },
    { onConflict: 'user_id' }
  );
  if (error) console.error('Failed to sync sound settings:', error.message);
}

export const useSoundStore = create<SoundState>()(
  persist(
    (set, get) => ({
      alarmSound: 'Timer',
      alarmVolume: 80,
      bgmId: 'mute',
      bgmVolume: 50,
      taskCompleteSound: true,

      fetchSoundSettings: async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('user_settings')
          .select('alarm_sound, alarm_volume, bgm_id, bgm_volume, task_complete_sound')
          .eq('user_id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Failed to fetch sound settings:', error.message);
          return;
        }

        if (data) {
          set({
            alarmSound: data.alarm_sound ?? 'Timer',
            alarmVolume: data.alarm_volume ?? 80,
            bgmId: data.bgm_id ?? 'mute',
            bgmVolume: data.bgm_volume ?? 50,
            taskCompleteSound: data.task_complete_sound ?? true,
          });
        }
      },

      _syncToSupabase: () => {
        if (syncTimer) clearTimeout(syncTimer);
        syncTimer = setTimeout(() => {
          const { alarmSound, alarmVolume, bgmId, bgmVolume, taskCompleteSound } = get();
          pushSoundToDb({ alarmSound, alarmVolume, bgmId, bgmVolume, taskCompleteSound });
        }, 800);
      },

      update: (patch) => {
        set((s) => ({ ...s, ...patch }));
        get()._syncToSupabase();
      },
    }),
    { name: 'sound-store' }
  )
);
