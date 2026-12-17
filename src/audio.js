const NOTE = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

const MELODY = [
  72, 76, 79, 76, 81, 79, 76, 72,
  74, 77, 81, 77, 79, 77, 74, 69,
  72, 76, 79, 76, 81, 79, 84, 79,
  77, 76, 74, 71, 72, 0, 0, 0,
];

const BASS = [
  48, 0, 48, 0, 52, 0, 48, 0,
  45, 0, 45, 0, 50, 0, 45, 0,
  48, 0, 48, 0, 52, 0, 55, 0,
  53, 0, 50, 0, 43, 0, 48, 0,
];

export class Chiptune {
  constructor(scene) {
    this.scene = scene;
    this.ctx = scene.sound.context || null;
    this.out = scene.sound.masterVolumeNode || this.ctx?.destination || null;
    this.muted = false;
    this.musicOn = false;
    this.step = 0;
    this.nextNoteTime = 0;
    this.timer = null;
  }

  get enabled() {
    return Boolean(this.ctx && this.out && !this.muted);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopMusic();
    } else if (this.musicOn) {
      this.startMusic();
    }
    return this.muted;
  }

  tone(midi, duration, { type = 'square', volume = 0.06, slideTo = 0, at = 0 } = {}) {
    if (!this.enabled || midi <= 0) return;
    const t = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(NOTE(midi), t);
    if (slideTo > 0) {
      osc.frequency.exponentialRampToValueAtTime(NOTE(slideTo), t + duration);
    }
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  noise(duration = 0.1, volume = 0.08) {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    src.buffer = buffer;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(gain);
    gain.connect(this.out);
    src.start(t);
  }

  play(name) {
    if (!this.enabled) return;
    switch (name) {
      case 'jump':
        this.tone(52, 0.2, { slideTo: 72, volume: 0.05 });
        break;
      case 'coin':
        this.tone(83, 0.07, { volume: 0.05 });
        this.tone(88, 0.18, { volume: 0.05, at: 0.07 });
        break;
      case 'stomp':
        this.noise(0.08, 0.07);
        this.tone(40, 0.12, { slideTo: 28, volume: 0.07 });
        break;
      case 'bump':
        this.tone(36, 0.09, { slideTo: 30, volume: 0.07 });
        this.noise(0.05, 0.04);
        break;
      case 'break':
        this.noise(0.22, 0.09);
        this.tone(48, 0.18, { slideTo: 24, volume: 0.06 });
        break;
      case 'sprout':
        [60, 64, 67, 72].forEach((m, i) => this.tone(m, 0.1, { volume: 0.04, at: i * 0.07 }));
        break;
      case 'powerup':
        [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => this.tone(m, 0.09, { volume: 0.05, at: i * 0.055 }));
        break;
      case 'shrink':
        [72, 67, 64, 60, 55].forEach((m, i) => this.tone(m, 0.1, { volume: 0.05, at: i * 0.06 }));
        break;
      case 'kick':
        this.tone(55, 0.12, { slideTo: 76, volume: 0.07 });
        break;
      case 'die':
        [67, 64, 60, 55, 48, 40].forEach((m, i) => this.tone(m, 0.16, { volume: 0.06, at: i * 0.12 }));
        break;
      case 'flag':
        [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => this.tone(m, 0.2, { volume: 0.055, at: i * 0.11 }));
        break;
      case 'oneUp':
        [76, 79, 88, 84, 86, 91].forEach((m, i) => this.tone(m, 0.12, { volume: 0.05, at: i * 0.09 }));
        break;
      default:
        break;
    }
  }

  startMusic() {
    this.musicOn = true;
    if (!this.enabled || this.timer) return;
    this.step = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.timer = setInterval(() => this.schedule(), 60);
  }

  stopMusic() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  schedule() {
    if (!this.enabled) return;
    const stepDur = 0.16;
    while (this.nextNoteTime < this.ctx.currentTime + 0.18) {
      const idx = this.step % MELODY.length;
      const at = Math.max(0, this.nextNoteTime - this.ctx.currentTime);
      if (MELODY[idx]) this.tone(MELODY[idx], 0.13, { type: 'square', volume: 0.025, at });
      if (BASS[idx]) this.tone(BASS[idx], 0.14, { type: 'triangle', volume: 0.055, at });
      this.step++;
      this.nextNoteTime += stepDur;
    }
  }

  destroy() {
    this.stopMusic();
  }
}
