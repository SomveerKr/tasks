import React, { useEffect, useRef } from 'react';
import { X, Pause, Square, SkipForward, Music, Play } from 'lucide-react';
import { usePomoStore, useSettingsStore, useUIStore, useTaskStore, useSoundStore } from '../../store';
import { formatSeconds } from '../../lib/utils';
import { SoundEngine, BGM_SOUNDS } from '../../lib/soundEngine';
import { showToast } from '../shared/Toast';

import { FaMapPin } from 'react-icons/fa';

export default function PomoPanel() {
  const { mode, secondsLeft, totalSeconds, running, sessionCount, taskId, setMode, tick, startStop, stop, skip } = usePomoStore();
  const { settings } = useSettingsStore();
  const { togglePomo } = useUIStore();
  const { tasks, updateTask } = useTaskStore();
  const { alarmSound, bgmId, bgmVolume } = useSoundStore();

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);


  // Tick interval
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => tick(), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  // Session complete detection
  useEffect(() => {
    if (secondsLeft === 0 && running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      SoundEngine.onPomoEnd(alarmSound);

      if (mode === 'focus') {
        // Credit pomo to task
        if (taskId) {
          const t = tasks.find((t) => t.id === taskId);
          if (t) updateTask(taskId, { pomosActual: t.pomosActual + 1 });
        }
        showToast('Focus session complete! Take a break', 'success');
      } else {
        showToast('Break over! Time to focus');
      }

      skip(settings.pomo);
    }
  }, [secondsLeft]);

  // BGM control when running state changes
  useEffect(() => {
    if (running && bgmId !== 'mute') {
      SoundEngine.startBgm(bgmId);
      SoundEngine.setBgmVolume(bgmVolume);
    } else if (!running) {
      SoundEngine.stopBgm();
    }
  }, [running]);

  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const R = 66;
  const circ = 2 * Math.PI * R;
  const offset = circ * (1 - progress);

  const currentTask = tasks.find((t) => t.id === taskId);
  const pomo = settings.pomo;

  const MODES: { id: 'focus' | 'short' | 'long'; label: string }[] = [
    { id: 'focus', label: 'Focus' },
    { id: 'short', label: 'Short Break' },
    { id: 'long', label: 'Long Break' },
  ];

  return (
    <div className="pomo-panel">
      {/* Header */}
      <div className="pomo-header">
        <span className="pomo-title">Pomodoro</span>
        <button className="pomo-close-btn" onClick={togglePomo}><X size={15} /></button>
      </div>

      {/* Mode tabs */}
      <div className="pomo-tabs">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`pomo-tab ${mode === m.id ? 'active' : ''}`}
            onClick={() => setMode(m.id, pomo)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Clock ring */}
      <div className="pomo-clock-wrap">
        <svg className="pomo-clock-svg" viewBox="0 0 160 160">
          <circle className="pomo-ring-bg" cx="80" cy="80" r={R} fill="none" strokeWidth="8" />
          <circle
            className="pomo-ring"
            cx="80" cy="80" r={R}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            transform="rotate(-90 80 80)"
          />
        </svg>
        <div className="pomo-clock-inner">
          <div className="pomo-time">{formatSeconds(secondsLeft)}</div>
          <div className="pomo-mode-label">
            {mode === 'focus' ? 'Focus' : mode === 'short' ? 'Short Break' : 'Long Break'}
          </div>
        </div>
      </div>

      {/* Current task */}
      <div className="pomo-current-task" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        {currentTask ? (
          <><FaMapPin size={10} style={{ flexShrink: 0, opacity: 0.7 }} />{currentTask.title}</>
        ) : 'No task selected'}
      </div>

      {/* Controls */}
      <div className="pomo-controls">
        <button className="pomo-ctrl-btn" onClick={() => stop(pomo)} title="Stop">
          <Square size={16} />
        </button>
        <button className="pomo-ctrl-btn main" onClick={startStop} title={running ? 'Pause' : 'Start'}>
          {running ? <Pause size={22} /> : <Play size={22} />}
        </button>
        <button className="pomo-ctrl-btn" onClick={() => skip(pomo)} title="Skip">
          <SkipForward size={16} />
        </button>
      </div>

      {/* Session info */}
      <div className="pomo-session-info">
        Session {sessionCount} of {pomo.sessions}
      </div>

      {/* BGM strip */}
      <BgmStrip />
    </div>
  );
}

function BgmStrip() {
  const { bgmId, bgmVolume, update } = useSoundStore();
  const { toggleWn } = useUIStore();
  const { running } = usePomoStore();

  const handleVol = (v: number) => {
    update({ bgmVolume: v });
    SoundEngine.setBgmVolume(v);
  };

  const current = BGM_SOUNDS.find((b) => b.id === bgmId);

  return (
    <div className="pomo-sound-strip">
      <button
        className={`pomo-bgm-btn ${bgmId !== 'mute' ? 'active' : ''}`}
        onClick={toggleWn}
        title="White Noise / BGM"
      >
        <Music size={12} />
        {current?.label ?? 'Mute'}
      </button>
      <input
        type="range"
        className="vol-slider"
        min={0}
        max={100}
        value={bgmVolume}
        onChange={(e) => handleVol(Number(e.target.value))}
      />
    </div>
  );
}
