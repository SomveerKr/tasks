import React, { useState, useRef, useEffect } from 'react';
import {
  X, Play, Settings, Clock, Volume2, Palette, User,
  Check, ChevronRight, Bell, Monitor, Sun, Moon, Edit2, Save,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUIStore, useSettingsStore, useSoundStore, useAuthStore } from '../../store';
import { SoundEngine, ALARM_SOUNDS, BGM_SOUNDS } from '../../lib/soundEngine';
import { FaMusic } from 'react-icons/fa';
import { BGM_ICON_MAP, ACCENT_COLORS } from '../../lib/constants';

type TabId = 'General' | 'Pomodoro' | 'Sound' | 'Theme' | 'Account';

const TABS: { id: TabId; icon: React.ReactNode; label: string }[] = [
  { id: 'General', icon: <Settings size={15} />, label: 'General' },
  { id: 'Pomodoro', icon: <Clock size={15} />, label: 'Pomodoro' },
  { id: 'Sound', icon: <Volume2 size={15} />, label: 'Sound' },
  { id: 'Theme', icon: <Palette size={15} />, label: 'Theme' },
  { id: 'Account', icon: <User size={15} />, label: 'Account' },
];

export default function SettingsModal() {
  const { closeSettings } = useUIStore();
  const { settings, updateSettings, updatePomoSettings, setDarkMode, setAccentColor } = useSettingsStore();
  const sound = useSoundStore();
  const [activeTab, setActiveTab] = useState<TabId>('General');

  const handleAlarmVol = (v: number) => {
    sound.update({ alarmVolume: v });
    SoundEngine.setAlarmVolume(v);
  };
  const handleBgmVol = (v: number) => {
    sound.update({ bgmVolume: v });
    SoundEngine.setBgmVolume(v);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeSettings()}>
      <div className="settings-modal-inner modal">
        {/* Header */}
        <div className="settings-header">
          <div className="settings-header-left">
            <div className="settings-header-icon">
              <Settings size={16} />
            </div>
            <span className="settings-header-title">Settings</span>
          </div>
          <button onClick={closeSettings} className="settings-close-btn" title="Close">
            <X size={15} />
          </button>
        </div>

        <div className="settings-layout">
          {/* Nav */}
          <nav className="settings-nav">
            {TABS.map((tab) => (
              <div
                key={tab.id}
                className={`settings-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="settings-nav-icon">{tab.icon}</span>
                <span className="settings-nav-label">{tab.label}</span>
                {activeTab === tab.id && <ChevronRight size={12} className="settings-nav-arrow" />}
              </div>
            ))}
          </nav>

          {/* Content */}
          <div className="settings-content">
            {activeTab === 'General' && (
              <div className="settings-section">
                <div className="settings-section-title">
                  <Settings size={15} />
                  General
                </div>

                <div className="settings-card">
                  <div className="settings-row">
                    <div className="settings-row-info">
                      <span className="settings-label">Show completed tasks</span>
                      <span className="settings-hint">Display finished tasks in the list</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={settings.showCompleted}
                        onChange={(e) => updateSettings({ showCompleted: e.target.checked })}
                      />
                      <span className="toggle-slider" />
                    </label>
                  </div>

                  <div className="settings-row">
                    <div className="settings-row-info">
                      <span className="settings-label">Week starts on</span>
                      <span className="settings-hint">Choose the first day of the week</span>
                    </div>
                    <select
                      className="settings-select"
                      value={settings.weekStart}
                      onChange={(e) => updateSettings({ weekStart: Number(e.target.value) as 0 | 1 })}
                    >
                      <option value={0}>Sunday</option>
                      <option value={1}>Monday</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Pomodoro' && (
              <div className="settings-section">
                <div className="settings-section-title">
                  <Clock size={15} />
                  Pomodoro
                </div>

                <div className="settings-card">
                  {[
                    { key: 'focus', label: 'Focus duration', hint: 'Time spent on deep work', suffix: 'min', max: 90 },
                    { key: 'short', label: 'Short break', hint: 'Rest between sessions', suffix: 'min', max: 30 },
                    { key: 'long', label: 'Long break', hint: 'Extended rest after cycle', suffix: 'min', max: 60 },
                    { key: 'sessions', label: 'Sessions per cycle', hint: 'Before a long break', suffix: '', max: 12 },
                  ].map(({ key, label, hint, suffix, max }) => (
                    <div key={key} className="settings-row">
                      <div className="settings-row-info">
                        <span className="settings-label">{label}</span>
                        <span className="settings-hint">{hint}</span>
                      </div>
                      <div className="settings-number-wrap">
                        <input
                          type="number"
                          className="settings-number"
                          value={settings.pomo[key as keyof typeof settings.pomo]}
                          min={1}
                          max={max}
                          onChange={(e) => updatePomoSettings({ [key]: Number(e.target.value) })}
                        />
                        {suffix && <span className="settings-suffix">{suffix}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'Sound' && (
              <div className="settings-section">
                <div className="settings-section-title">
                  <Volume2 size={15} />
                  Sound
                </div>

                <div className="settings-card">
                  <div className="settings-row">
                    <div className="settings-row-info">
                      <span className="settings-label">Task complete sound</span>
                      <span className="settings-hint">Play a chime when a task is done</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={sound.taskCompleteSound}
                        onChange={(e) => {
                          sound.update({ taskCompleteSound: e.target.checked });
                          SoundEngine.setTaskCompleteSound(e.target.checked);
                        }}
                      />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                </div>

                <div className="settings-subsection-label">
                  <Bell size={12} />
                  Alarm Sound
                </div>
                <div className="settings-card">
                  <div className="settings-alarm-row">
                    <select
                      className="settings-select settings-alarm-select"
                      value={sound.alarmSound}
                      onChange={(e) => sound.update({ alarmSound: e.target.value })}
                    >
                      {ALARM_SOUNDS.map((s) => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>
                    <button
                      className="settings-preview-btn"
                      onClick={() => SoundEngine.previewAlarm(sound.alarmSound)}
                      title="Preview alarm"
                    >
                      <Play size={12} />
                    </button>
                  </div>
                  <div className="settings-vol-row">
                    <span className="settings-vol-label">Volume</span>
                    <input
                      type="range"
                      className="vol-slider"
                      min={0} max={100}
                      value={sound.alarmVolume}
                      onChange={(e) => handleAlarmVol(Number(e.target.value))}
                      style={{ flex: 1 }}
                    />
                    <span className="settings-vol-val">{sound.alarmVolume}%</span>
                  </div>
                </div>

                <div className="settings-subsection-label" style={{ marginTop: 14 }}>
                  <Monitor size={12} />
                  Background Sound
                </div>
                <div className="settings-card" style={{ padding: '10px' }}>
                  <div className="wn-settings-grid">
                    {BGM_SOUNDS.map((b) => (
                      <div
                        key={b.id}
                        className={`wn-settings-card ${sound.bgmId === b.id ? 'active' : ''}`}
                        onClick={() => {
                          sound.update({ bgmId: b.id });
                          if (b.id === 'mute') SoundEngine.stopBgm();
                          else { SoundEngine.startBgm(b.id); SoundEngine.setBgmVolume(sound.bgmVolume); }
                        }}
                      >
                        <span className="wn-settings-card-emoji">{BGM_ICON_MAP[b.icon] ?? <FaMusic size={16} />}</span>
                        <span className="wn-settings-card-label">{b.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="settings-vol-row" style={{ marginTop: 4, marginBottom: 0 }}>
                    <span className="settings-vol-label">BGM Volume</span>
                    <input
                      type="range"
                      className="vol-slider"
                      min={0} max={100}
                      value={sound.bgmVolume}
                      onChange={(e) => handleBgmVol(Number(e.target.value))}
                      style={{ flex: 1 }}
                    />
                    <span className="settings-vol-val">{sound.bgmVolume}%</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Theme' && (
              <div className="settings-section">
                <div className="settings-section-title">
                  <Palette size={15} />
                  Appearance
                </div>

                <div className="settings-card">
                  <div className="settings-row">
                    <div className="settings-row-info">
                      <span className="settings-label">Color scheme</span>
                      <span className="settings-hint">Light or dark interface</span>
                    </div>
                    <div className="theme-toggle-btns">
                      <button
                        className={`theme-toggle-btn ${!settings.darkMode ? 'active' : ''}`}
                        onClick={() => setDarkMode(false)}
                        title="Light mode"
                      >
                        <Sun size={14} />
                        Light
                      </button>
                      <button
                        className={`theme-toggle-btn ${settings.darkMode ? 'active' : ''}`}
                        onClick={() => setDarkMode(true)}
                        title="Dark mode"
                      >
                        <Moon size={14} />
                        Dark
                      </button>
                    </div>
                  </div>
                </div>

                <div className="settings-subsection-label">
                  <Palette size={12} />
                  Accent Color
                </div>
                <div className="settings-card">
                  <div className="accent-swatches" style={{ marginBottom: 14 }}>
                    {ACCENT_COLORS.map((c) => (
                      <div
                        key={c}
                        className={`accent-swatch ${settings.accentColor === c ? 'selected' : ''}`}
                        style={{ background: c }}
                        onClick={() => setAccentColor(c)}
                      >
                        {settings.accentColor === c && <Check size={12} strokeWidth={3} color="#fff" />}
                      </div>
                    ))}
                  </div>
                  <div className="settings-row" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                    <div className="settings-row-info">
                      <span className="settings-label">Custom color</span>
                      <span className="settings-hint">Pick any hex color</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div
                        style={{
                          width: 20, height: 20, borderRadius: 4,
                          background: settings.accentColor,
                          border: '1px solid var(--border)',
                          flexShrink: 0,
                        }}
                      />
                      <input
                        type="color"
                        value={settings.accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        style={{
                          width: 40, height: 32, borderRadius: 6,
                          border: '1px solid var(--border)',
                          cursor: 'pointer',
                          background: 'var(--bg-button)',
                          padding: '2px',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Account' && <AccountTab />}
          </div>
        </div>
      </div>
    </div>
  );
}

function AccountTab() {
  const { user, logout, updateUser } = useAuthStore();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [nameValue, setNameValue] = useState(user?.name ?? '');
  const [saved, setSaved] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const initials = user?.name
    ?.split(' ')
    .map((w: string) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? 'U';

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const handleSave = () => {
    const trimmed = nameValue.trim();
    if (trimmed && trimmed !== user?.name) {
      updateUser({ name: trimmed });
    }
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') { setEditing(false); setNameValue(user?.name ?? ''); }
  };

  return (
    <div className="settings-section">
      <div className="settings-section-title">
        <User size={15} />
        Account
      </div>

      {/* Profile Hero */}
      <div className="account-hero">
        <div className="account-avatar">
          <span>{initials}</span>
          <div className="account-avatar-ring" />
        </div>
        <div className="account-hero-info">
          <div className="account-hero-name">{user?.name ?? 'Unknown User'}</div>
          <div className="account-hero-email">{user?.email}</div>
          <div className="account-hero-badge">
            <span className="account-badge-dot" />
            Active
          </div>
        </div>
      </div>

      <div className="settings-card" style={{ marginTop: 16 }}>
        {/* Display name row */}
        <div className="settings-row" style={{ alignItems: 'flex-start', paddingTop: 14, paddingBottom: 14 }}>
          <div className="settings-row-info">
            <span className="settings-label">Display name</span>
            <span className="settings-hint">How you appear in the app</span>
          </div>
          <div className="account-name-edit">
            {editing ? (
              <>
                <input
                  ref={inputRef}
                  className="account-name-input"
                  value={nameValue}
                  onChange={(e) => setNameValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  maxLength={50}
                  placeholder="Your name"
                />
                <button className="account-save-btn" onClick={handleSave} title="Save">
                  <Save size={13} />
                </button>
                <button
                  className="account-cancel-btn"
                  onClick={() => { setEditing(false); setNameValue(user?.name ?? ''); }}
                  title="Cancel"
                >
                  <X size={13} />
                </button>
              </>
            ) : (
              <>
                <span className="account-name-display">
                  {user?.name ?? '—'}
                </span>
                {saved && (
                  <span className="account-saved-badge">
                    <Check size={11} /> Saved
                  </span>
                )}
                <button
                  className="account-edit-btn"
                  onClick={() => setEditing(true)}
                  title="Edit display name"
                >
                  <Edit2 size={13} />
                  Edit
                </button>
              </>
            )}
          </div>
        </div>

        {/* Email row */}
        <div className="settings-row" style={{ borderBottom: 'none', paddingBottom: 14 }}>
          <div className="settings-row-info">
            <span className="settings-label">Email address</span>
            <span className="settings-hint">Cannot be changed</span>
          </div>
          <span className="account-email-display">{user?.email}</span>
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <button
          onClick={async () => { await logout(); navigate('/auth/login'); }}
          className="modal-btn danger"
          style={{ width: '100%', height: 40, fontSize: 14, fontWeight: 500, letterSpacing: '0.01em' }}
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
