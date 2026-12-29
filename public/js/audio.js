// Procedural retro arcade Web Audio SFX (zero external audio files needed)
(function () {
  class ArcadeAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      return this.enabled;
    }

    tone(freqStart, freqEnd, duration, type = 'square', gainVal = 0.12, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    noise(duration, gainVal = 0.12, highpass = 400, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(highpass, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.01);
    }

    select() {
      this.tone(420, 640, 0.09, 'triangle', 0.12);
    }

    confirm() {
      this.tone(440, 660, 0.08, 'square', 0.1);
      this.tone(660, 880, 0.14, 'square', 0.1, 0.07);
    }

    jump() {
      this.tone(220, 520, 0.13, 'triangle', 0.1);
    }

    hit(heavy = false, comboStep = 0) {
      const pitchBoost = 1 + Math.min(comboStep, 8) * 0.08;
      this.noise(heavy ? 0.14 : 0.08, heavy ? 0.2 : 0.14, heavy ? 220 : 600);
      this.tone((heavy ? 165 : 240) * pitchBoost, 55 * pitchBoost, heavy ? 0.14 : 0.09, 'sawtooth', heavy ? 0.15 : 0.1);
    }

    finisherHit(isSpree = false) {
      // Heavy anime finisher crunch + deep sub-bass impact boom!
      const dur = isSpree ? 0.28 : 0.22;
      this.noise(dur, isSpree ? 0.28 : 0.23, isSpree ? 140 : 190);
      this.tone(isSpree ? 135 : 160, 34, dur, 'sawtooth', isSpree ? 0.22 : 0.18);
      this.tone(isSpree ? 90 : 110, 28, dur + 0.08, 'triangle', isSpree ? 0.2 : 0.15, 0.02);
    }

    cancelFlash(isSuper = false) {
      if (isSuper) {
        this.tone(420, 1180, 0.22, 'sawtooth', 0.13);
        this.tone(640, 1480, 0.18, 'triangle', 0.11, 0.04);
      } else {
        this.tone(520, 860, 0.1, 'triangle', 0.1);
      }
    }

    launch() {
      this.tone(240, 740, 0.16, 'triangle', 0.13);
      this.noise(0.09, 0.11, 900);
    }

    groundBounce() {
      this.noise(0.16, 0.22, 180);
      this.tone(140, 42, 0.18, 'sawtooth', 0.16);
    }

    hurt() {
      this.tone(320, 120, 0.18, 'sawtooth', 0.13);
      this.noise(0.1, 0.12, 300);
    }

    ko() {
      this.tone(280, 75, 0.36, 'sawtooth', 0.15);
      this.tone(190, 55, 0.42, 'square', 0.1, 0.12);
    }

    chargePulse(tier = 0) {
      const base = 280 + tier * 175;
      this.tone(base, base * 1.45, 0.16, 'triangle', 0.11);
      this.tone(base * 1.5, base * 2.0, 0.14, 'sine', 0.08, 0.03);
    }

    hyperBeam(tier = 0) {
      const dur = 0.28 + tier * 0.14;
      this.noise(dur, 0.16 + tier * 0.03, 520 - tier * 110);
      this.tone(860 + tier * 240, 210, dur, 'sawtooth', 0.13 + tier * 0.02);
      this.tone(1320 + tier * 260, 420, dur * 0.85, 'sine', 0.09, 0.02);
    }

    multiverseSummon() {
      const notes = [440, 554, 659, 880, 1108];
      notes.forEach((f, i) => {
        this.tone(f, f * 1.12, 0.16, 'triangle', 0.09, i * 0.045);
      });
      this.noise(0.2, 0.11, 1400, 0.05);
    }

    blackHoleBurst(ratio = 0.5) {
      this.noise(0.26 + ratio * 0.14, 0.22 + ratio * 0.08, 220);
      this.tone(240 + ratio * 120, 42, 0.48 + ratio * 0.16, 'sawtooth', 0.18);
      this.tone(580 + ratio * 220, 95, 0.42, 'sine', 0.13, 0.03);
    }

    snare() {
      this.noise(0.11, 0.14, 1400);
      this.tone(540, 290, 0.12, 'triangle', 0.12);
      this.tone(780, 420, 0.1, 'square', 0.08, 0.04);
    }

    stratagemLock(count = 1) {
      const base = 520 + Math.min(count, 6) * 95;
      this.tone(base, base * 1.25, 0.09, 'triangle', 0.11);
      this.tone(base * 1.5, base * 1.5, 0.08, 'sine', 0.08, 0.04);
    }

    critHit() {
      this.noise(0.14, 0.18, 900);
      this.tone(660, 1320, 0.16, 'sawtooth', 0.13);
      this.tone(990, 1760, 0.18, 'triangle', 0.11, 0.04);
    }

    lifeDrain(healed = true) {
      // Lush emerald-gold life siphon + rising vitality heal chord!
      this.noise(0.16, 0.12, 650);
      this.tone(240, 520, 0.22, 'sawtooth', 0.11);
      if (healed) {
        const chord = [440, 554, 659, 880];
        chord.forEach((f, i) => {
          this.tone(f, f * 1.06, 0.18, 'triangle', 0.095, 0.05 + i * 0.045);
        });
      }
    }

    enemyStrike(heavy = false) {
      this.noise(heavy ? 0.14 : 0.08, heavy ? 0.16 : 0.11, heavy ? 320 : 680);
      this.tone(heavy ? 220 : 310, heavy ? 68 : 110, heavy ? 0.16 : 0.1, 'sawtooth', heavy ? 0.13 : 0.09);
    }

    bossWarning() {
      for (let i = 0; i < 3; i++) {
        this.tone(520, 340, 0.16, 'sawtooth', 0.12, i * 0.24);
        this.tone(260, 170, 0.16, 'square', 0.08, i * 0.24 + 0.05);
      }
    }

    pickupHeal() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((f, i) => {
        this.tone(f, f * 1.04, 0.13, 'triangle', 0.1, i * 0.05);
      });
    }

    victoryFanfare() {
      const fanfare = [
        [523, 0.0, 0.14],
        [659, 0.13, 0.14],
        [784, 0.26, 0.16],
        [1046, 0.42, 0.36],
        [784, 0.42, 0.36],
      ];
      fanfare.forEach(([f, d, dur]) => {
        this.tone(f, f * 1.01, dur, 'triangle', 0.13, d);
      });
    }

    attack(kind) {
      switch (kind) {
        case 'bite':
          this.noise(0.08, 0.17, 750);
          this.tone(260, 92, 0.11, 'sawtooth', 0.14);
          this.tone(480, 190, 0.07, 'square', 0.09, 0.02);
          break;
        case 'knife_slash':
          this.noise(0.07, 0.13, 2200);
          this.tone(980, 360, 0.09, 'triangle', 0.11);
          break;
        case 'shield_bash':
          this.noise(0.1, 0.16, 360);
          this.tone(195, 72, 0.13, 'square', 0.13);
          this.tone(310, 130, 0.08, 'triangle', 0.09, 0.02);
          break;
        case 'pan_clang':
          // Iconic heavy cast-iron frying pan BONK + metallic ring!
          this.noise(0.14, 0.2, 520);
          this.tone(155, 52, 0.18, 'sawtooth', 0.16);
          this.tone(680, 540, 0.24, 'triangle', 0.14, 0.01);
          this.tone(1040, 860, 0.2, 'sine', 0.1, 0.02);
          break;
        case 'wind_gust':
          this.noise(0.22, 0.15, 920);
          this.tone(320, 740, 0.14, 'sine', 0.1);
          this.tone(740, 260, 0.16, 'triangle', 0.09, 0.1);
          break;
        case 'solar_punch':
          this.tone(340, 140, 0.12, 'sawtooth', 0.12);
          this.noise(0.07, 0.09, 900);
          break;
        case 'solar_dash':
          this.tone(280, 760, 0.18, 'sawtooth', 0.12);
          this.noise(0.16, 0.14, 1200);
          break;
        case 'black_hole':
          this.tone(180, 48, 0.55, 'sawtooth', 0.16);
          this.tone(520, 110, 0.48, 'sine', 0.12, 0.05);
          break;
        case 'chrono_slash':
          this.tone(620, 280, 0.1, 'triangle', 0.11);
          this.tone(820, 390, 0.1, 'triangle', 0.09, 0.05);
          break;
        case 'arcane_beam':
          this.tone(920, 340, 0.24, 'sawtooth', 0.11);
          this.tone(1240, 480, 0.2, 'sine', 0.08, 0.02);
          break;
        case 'chrono_barrage':
          for (let i = 0; i < 4; i++) {
            this.tone(720 + i * 110, 290, 0.12, 'square', 0.08, i * 0.055);
          }
          break;
        case 'bolo_throw':
          this.tone(360, 540, 0.12, 'triangle', 0.1);
          this.noise(0.09, 0.08, 1600);
          break;
        case 'bolo_trip':
          this.tone(240, 120, 0.16, 'sawtooth', 0.11);
          this.noise(0.11, 0.1, 700);
          break;
        case 'bolo_spin':
          for (let i = 0; i < 5; i++) {
            this.tone(320 + i * 75, 580 + i * 60, 0.09, 'triangle', 0.09, i * 0.07);
          }
          break;
        case 'spoon_smash':
          this.tone(210, 88, 0.14, 'square', 0.13);
          this.noise(0.08, 0.12, 420);
          break;
        case 'vine_slam':
          this.tone(150, 62, 0.22, 'sawtooth', 0.15);
          this.noise(0.18, 0.14, 300);
          this.tone(420, 640, 0.16, 'triangle', 0.08, 0.08);
          break;
        case 'shell_tornado':
          this.noise(0.45, 0.14, 700);
          this.tone(260, 520, 0.4, 'triangle', 0.11);
          break;
        case 'saber':
          this.noise(0.08, 0.12, 2200);
          this.tone(860, 310, 0.1, 'triangle', 0.1);
          break;
        case 'pistol':
          this.noise(0.11, 0.2, 900);
          this.tone(540, 95, 0.11, 'square', 0.14);
          break;
        case 'rifle_blast':
          this.noise(0.22, 0.26, 420);
          this.tone(320, 48, 0.24, 'sawtooth', 0.19);
          this.tone(720, 140, 0.14, 'square', 0.12, 0.01);
          break;
        case 'sniper_shot':
          // Supersonic crack + rail-fast piercing metallic ring!
          this.noise(0.16, 0.24, 1500);
          this.tone(1480, 220, 0.18, 'sawtooth', 0.15);
          this.tone(920, 110, 0.22, 'triangle', 0.14, 0.02);
          break;
        case 'erratta_cannon':
          // Chaotic booming elemental cannon volley (boom + crackle + frost chime + fire whoosh!)
          this.noise(0.32, 0.28, 280);
          this.tone(190, 38, 0.34, 'sawtooth', 0.2);
          this.tone(1180, 460, 0.16, 'square', 0.11, 0.03);
          this.tone(680, 1360, 0.18, 'triangle', 0.1, 0.06);
          this.tone(520, 240, 0.2, 'sine', 0.1, 0.1);
          break;
        case 'deadeye':
          for (let i = 0; i < 4; i++) {
            this.noise(0.07, 0.16, 1000, i * 0.075);
            this.tone(560 + i * 40, 110, 0.08, 'square', 0.11, i * 0.075);
          }
          break;
        default:
          this.tone(300, 160, 0.1, 'square', 0.1);
      }
    }
  }

  window.ArcadeAudio = new ArcadeAudio();
})();
