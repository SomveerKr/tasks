// Sound Engine — Web Audio API for UI sounds + HTML Audio for BGM/alarms
// Audio files are served from /public/audio/ → accessible at /audio/

const AUDIO_BASE = '/audio/';

export const ALARM_SOUNDS = [
  { id: 'Timer',       label: 'Timer',          file: 'alm_Timer.mp3' },
  { id: 'Bell1',       label: 'Bell',            file: 'alm_Bell1.mp3' },
  { id: 'Bell2',       label: 'Bell 2',          file: 'alm_Bell2.mp3' },
  { id: 'SchoolBell',  label: 'School Bell',     file: 'alm_SchoolBell.mp3' },
  { id: 'WindChimes',  label: 'Wind Chimes',     file: 'alm_WindChimes.mp3' },
  { id: 'Fanfare',     label: 'Fanfare',         file: 'alm_Fanfare.mp3' },
  { id: 'Victory',     label: 'Victory',         file: 'alm_Victory.mp3' },
  { id: 'Music1',      label: 'Music 1',         file: 'alm_Music1.mp3' },
  { id: 'Music2',      label: 'Music 2',         file: 'alm_Music2.mp3' },
  { id: 'Music3',      label: 'Music 3',         file: 'alm_Music3.mp3' },
  { id: 'PianoMusic',  label: 'Piano',           file: 'alm_PianoMusic.mp3' },
  { id: 'AlarmBeep',   label: 'Alarm Beep',      file: 'alm_AlarmBeep.mp3' },
  { id: 'Beeps',       label: 'Beeps',           file: 'alm_Beeps.mp3' },
  { id: 'BicycleBell', label: 'Bicycle Bell',    file: 'alm_BicycleBell.mp3' },
  { id: 'Birdcall',    label: 'Bird Call',       file: 'alm_Birdcall.mp3' },
  { id: 'CarHorn',     label: 'Car Horn',        file: 'alm_CarHorn.mp3' },
  { id: 'ClownHorn',   label: 'Clown Horn',      file: 'alm_ClownHorn.mp3' },
  { id: 'CockCrow',    label: 'Cock Crow',       file: 'alm_CockCrow.mp3' },
  { id: 'Cuckoo',      label: 'Cuckoo',          file: 'alm_Cuckoo.mp3' },
  { id: 'DrumCymbal',  label: 'Drum Cymbal',     file: 'alm_DrumCymbalCrash.mp3' },
  { id: 'PartyHorn',   label: 'Party Horn',      file: 'alm_PartyHorn.mp3' },
  { id: 'Percussion',  label: 'Percussion',      file: 'alm_Percussion.mp3' },
  { id: 'RingTone',    label: 'Ring Tone',       file: 'alm_RingTone.mp3' },
  { id: 'Satellite',   label: 'Satellite',       file: 'alm_Satellite.mp3' },
  { id: 'ToyHonk',     label: 'Toy Honk',        file: 'alm_ToyNoisemakerHonk.mp3' },
  { id: 'Whistle',     label: 'Whistle',         file: 'alm_Whistle.mp3' },
  { id: 'WindUp',      label: 'Wind Up',         file: 'alm_WindUp.mp3' },
];

export const BGM_SOUNDS = [
  { id: 'mute',         label: 'Mute',        icon: 'mute',       file: null },
  { id: 'Rain',         label: 'Rain',        icon: 'rain',       file: 'bgm_Rain.m4a' },
  { id: 'OceanShore',   label: 'Ocean',       icon: 'ocean',      file: 'bgm_OceanShore.m4a' },
  { id: 'Stream',       label: 'Stream',      icon: 'stream',     file: 'bgm_Stream.m4a' },
  { id: 'FireBurning',  label: 'Bonfire',     icon: 'fire',       file: 'bgm_FireBurning.m4a' },
  { id: 'Wilderness',   label: 'Wilderness',  icon: 'wilderness', file: 'bgm_Wilderness.m4a' },
  { id: 'Frogs',        label: 'Frogs',       icon: 'frogs',      file: 'bgm_Frogs.m4a' },
  { id: 'Wind',         label: 'Wind',        icon: 'wind',       file: 'bgm_WindThroughTrees.m4a' },
  { id: 'WindCrickets', label: 'Crickets',    icon: 'crickets',   file: 'bgm_WindWithCrickets.m4a' },
  { id: 'CoffeeShop',   label: 'Coffee',      icon: 'coffee',     file: 'bgm_CofficeShop.m4a' },
  { id: 'Library',      label: 'Library',     icon: 'library',    file: 'bgm_Library.m4a' },
  { id: 'Classroom',    label: 'Classroom',   icon: 'classroom',  file: 'bgm_Classroom.m4a' },
  { id: 'BrownNoise',   label: 'Brown Noise', icon: 'brownnoise', file: 'bgm_BrownNoise.m4a' },
  { id: 'Ticking',      label: 'Ticking',     icon: 'ticking',    file: 'bgm_Ticking.m4a' },
  { id: 'FastTicking',  label: 'Countdown',   icon: 'countdown',  file: 'bgm_FastTicking.m4a' },
  { id: 'Metronome',    label: 'Metronome',   icon: 'metronome',  file: 'bgm_Metronome.m4a' },
];

// ─────────────────────────────────────────────────────────────────────────────
class SoundEngineClass {
  private ctx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private alarmAudio: HTMLAudioElement | null = null;
  private previewAudio: HTMLAudioElement | null = null;
  private currentBgmId = 'mute';
  private bgmVolume = 0.5;
  private alarmVolume = 0.8;
  private taskCompleteEnabled = true;

  // ── AudioContext: create once, always resume before use ───
  private async getCtx(): Promise<AudioContext> {
    if (!this.ctx) {
      // AudioContext must be created during a user gesture
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  /** Pre-warm: call on first click so ctx is ready */
  resumeContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // ── Initialise with persisted settings ────────────────────
  init(settings: {
    alarmVolume?: number;
    bgmVolume?: number;
    taskCompleteSound?: boolean;
  }) {
    this.alarmVolume       = (settings.alarmVolume ?? 80) / 100;
    this.bgmVolume         = (settings.bgmVolume   ?? 50) / 100;
    this.taskCompleteEnabled = settings.taskCompleteSound ?? true;
  }

  // ── UI sounds (Web Audio API — synthesised, no files) ─────

  async onTaskAdd() {
    try {
      const ctx = await this.getCtx();
      const now  = ctx.currentTime;
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.12);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch (e) {
      console.warn('[SoundEngine] onTaskAdd error:', e);
    }
  }

  async onTaskComplete() {
    if (!this.taskCompleteEnabled) return;
    try {
      const ctx = await this.getCtx();
      const now  = ctx.currentTime;
      // Two-note chime: C5 then G5
      const notes: [number, number][] = [[523.25, 0], [783.99, 0.18]];
      for (const [freq, delay] of notes) {
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0,    now + delay);
        gain.gain.linearRampToValueAtTime(0.22, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.38);
        osc.start(now + delay);
        osc.stop(now + delay + 0.40);
      }
    } catch (e) {
      console.warn('[SoundEngine] onTaskComplete error:', e);
    }
  }

  async onTaskDelete() {
    try {
      const ctx = await this.getCtx();
      const now  = ctx.currentTime;
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.22);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch (e) {
      console.warn('[SoundEngine] onTaskDelete error:', e);
    }
  }

  // ── Alarm (plays a real audio file) ───────────────────────

  onPomoEnd(alarmSoundId: string) {
    const sound = ALARM_SOUNDS.find((s) => s.id === alarmSoundId);
    if (!sound) return;
    this._stopEl(this.alarmAudio);
    const audio = this._mkAudio(sound.file, this.alarmVolume, false);
    audio.play().catch((e) => console.warn('[SoundEngine] alarm play error:', e));
    this.alarmAudio = audio;
  }

  previewAlarm(alarmSoundId: string) {
    const sound = ALARM_SOUNDS.find((s) => s.id === alarmSoundId);
    if (!sound) return;
    this._stopEl(this.previewAudio);
    this.previewAudio = null;
    const audio = this._mkAudio(sound.file, this.alarmVolume, false);
    audio.play().catch((e) => console.warn('[SoundEngine] preview play error:', e));
    this.previewAudio = audio;
    setTimeout(() => this.stopPreview(), 5000);
  }

  stopPreview() {
    this._stopEl(this.previewAudio);
    this.previewAudio = null;
  }

  // ── BGM / White noise (looping audio file) ─────────────────

  startBgm(id: string) {
    this.stopBgm();
    const sound = BGM_SOUNDS.find((s) => s.id === id);
    if (!sound || !sound.file) return;
    const audio = this._mkAudio(sound.file, this.bgmVolume, true);
    audio.play().catch((e) => console.warn('[SoundEngine] BGM play error:', e));
    this.bgmAudio      = audio;
    this.currentBgmId  = id;
  }

  stopBgm() {
    this._stopEl(this.bgmAudio);
    this.bgmAudio     = null;
    this.currentBgmId = 'mute';
  }

  setBgmVolume(vol: number) {
    this.bgmVolume = vol / 100;
    if (this.bgmAudio) this.bgmAudio.volume = this.bgmVolume;
  }

  setAlarmVolume(vol: number) {
    this.alarmVolume = vol / 100;
  }

  setTaskCompleteSound(enabled: boolean) {
    this.taskCompleteEnabled = enabled;
  }

  getCurrentBgmId() { return this.currentBgmId; }
  isBgmPlaying()    { return !!this.bgmAudio && !this.bgmAudio.paused; }

  // ── Private helpers ────────────────────────────────────────

  private _mkAudio(file: string, volume: number, loop: boolean): HTMLAudioElement {
    const audio  = new Audio(`${AUDIO_BASE}${file}`);
    audio.volume = volume;
    audio.loop   = loop;
    return audio;
  }

  private _stopEl(el: HTMLAudioElement | null) {
    if (el) {
      el.pause();
      el.src = '';
    }
  }
}

export const SoundEngine = new SoundEngineClass();
