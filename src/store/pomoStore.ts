import { create } from 'zustand';
import type { Settings } from './settingsStore';

type PomoMode = 'focus' | 'short' | 'long';

interface PomoState {
  mode: PomoMode;
  secondsLeft: number;
  totalSeconds: number;
  running: boolean;
  sessionCount: number;
  taskId: string | null;

  setMode: (mode: PomoMode, settings: Settings['pomo']) => void;
  tick: () => void;
  startStop: () => void;
  stop: (settings: Settings['pomo']) => void;
  skip: (settings: Settings['pomo']) => void;
  setTask: (id: string | null) => void;
}

function modeSecs(mode: PomoMode, pomo: Settings['pomo']): number {
  if (mode === 'focus') return pomo.focus * 60;
  if (mode === 'short') return pomo.short * 60;
  return pomo.long * 60;
}

export const usePomoStore = create<PomoState>()((set, get) => ({
  mode: 'focus',
  secondsLeft: 25 * 60,
  totalSeconds: 25 * 60,
  running: false,
  sessionCount: 1,
  taskId: null,

  setMode: (mode, settings) => {
    const secs = modeSecs(mode, settings);
    set({ mode, secondsLeft: secs, totalSeconds: secs, running: false });
  },
  tick: () => set((s) => ({ secondsLeft: Math.max(0, s.secondsLeft - 1) })),
  startStop: () => set((s) => ({ running: !s.running })),
  stop: (settings) => {
    const secs = modeSecs(get().mode, settings);
    set({ running: false, secondsLeft: secs, totalSeconds: secs });
  },
  skip: (settings) => {
    const { mode, sessionCount } = get();
    let nextMode: PomoMode;
    let nextSession = sessionCount;
    if (mode === 'focus') {
      nextSession++;
      nextMode = nextSession > settings.sessions ? 'long' : 'short';
      if (nextMode === 'long') nextSession = 1;
    } else {
      nextMode = 'focus';
    }
    const secs = modeSecs(nextMode, settings);
    set({ mode: nextMode, secondsLeft: secs, totalSeconds: secs, running: false, sessionCount: nextSession });
  },
  setTask: (id) => set({ taskId: id }),
}));
