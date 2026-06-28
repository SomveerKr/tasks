import React from 'react';
import { X, Volume2 } from 'lucide-react';
import { FaMusic } from 'react-icons/fa';
import { useUIStore, useSoundStore } from '../../store';
import { SoundEngine, BGM_SOUNDS } from '../../lib/soundEngine';
import { BGM_ICON_MAP } from '../../lib/constants';

export default function WnPanel() {
  const { wnOpen, toggleWn } = useUIStore();
  const { bgmId, bgmVolume, update } = useSoundStore();

  if (!wnOpen) return null;

  const handleSelect = (id: string) => {
    update({ bgmId: id });
    if (id === 'mute') {
      SoundEngine.stopBgm();
    } else {
      SoundEngine.startBgm(id);
      SoundEngine.setBgmVolume(bgmVolume);
    }
  };

  const handleVol = (v: number) => {
    update({ bgmVolume: v });
    SoundEngine.setBgmVolume(v);
  };

  return (
    <div className="wn-panel">
      <div className="wn-panel-header">
        <span className="wn-panel-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <FaMusic size={13} /> White Noise
        </span>
        <button
          style={{ width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, color: 'var(--text-muted)' }}
          onClick={toggleWn}
        >
          <X size={15} />
        </button>
      </div>

      <div className="wn-grid">
        {BGM_SOUNDS.map((sound) => (
          <div
            key={sound.id}
            className={`wn-card ${bgmId === sound.id ? 'active' : ''}`}
            onClick={() => handleSelect(sound.id)}
            title={sound.label}
          >
            <div className="wn-card-emoji">{BGM_ICON_MAP[sound.icon] ?? <FaMusic size={16} />}</div>
            <div className="wn-card-label">{sound.label}</div>
          </div>
        ))}
      </div>

      <div className="wn-vol-row">
        <Volume2 size={13} color="var(--text-muted)" />
        <input
          type="range"
          className="vol-slider"
          min={0}
          max={100}
          value={bgmVolume}
          onChange={(e) => handleVol(Number(e.target.value))}
        />
        <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 28 }}>{bgmVolume}%</span>
      </div>
    </div>
  );
}
