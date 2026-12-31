// Procedural retro arcade Web Audio SFX (zero external audio files needed)
(function () {
  // MIDI note number -> frequency (Hz)
  const midiFreq = (n) => 440 * Math.pow(2, (n - 69) / 12);

  // 5 procedural 16-bit/32-bit arcade tracks (16th-note step sequencers, 32 or 64 steps)
  const BGM_TRACKS = {
    select: {
      bpm: 116,
      steps: 32,
      // Heroic starry D-minor -> Bb -> C -> A synthwave select groove
      bass: [
        38,0,38,0, 38,0,45,0,  34,0,34,0, 34,0,41,0,
        36,0,36,0, 36,0,43,0,  33,0,33,0, 36,0,37,0,
      ],
      arp: [
        62,65,69,74, 69,65,62,69,  58,62,65,70, 65,62,58,65,
        60,64,67,72, 67,64,60,67,  57,61,64,69, 64,61,57,64,
      ],
      lead: [
        74,0,0,72, 74,0,77,0,  70,0,0,69, 70,0,74,0,
        72,0,0,70, 72,0,76,0,  69,0,0,0,  0,0,0,0,
      ],
      kick:  [1,0,0,0, 0,0,1,0,  1,0,0,0, 0,0,1,0,  1,0,0,0, 0,0,1,0,  1,0,0,0, 0,0,0,0],
      snare: [0,0,0,0, 1,0,0,0,  0,0,0,0, 1,0,0,0,  0,0,0,0, 1,0,0,0,  0,0,0,0, 1,0,0,1],
      hat:   [0,0,1,0, 0,0,1,0,  0,0,1,0, 0,0,1,0,  0,0,1,0, 0,0,1,0,  0,0,1,0, 0,1,0,1],
      leadWave: 'triangle',
      bassWave: 'sawtooth',
      vol: 0.24,
    },
    stage: {
      bpm: 134,
      steps: 64,
      // Driving cosmic beat-'em-up theme in C minor (Cm -> Ab -> Bb -> G -> Cm -> Fm -> Ab -> G)
      bass: [
        36,0,36,48, 36,0,39,0,  32,0,32,44, 32,0,36,0,
        34,0,34,46, 34,0,38,0,  31,0,31,43, 31,34,35,31,
        36,0,36,48, 36,0,39,0,  41,0,41,53, 41,0,44,0,
        32,0,32,44, 34,0,34,46, 31,0,31,43, 31,0,35,0,
      ],
      arp: [
        60,63,67,72, 67,63,60,67,  56,60,63,68, 63,60,56,63,
        58,62,65,70, 65,62,58,65,  55,59,62,67, 62,59,55,62,
        60,63,67,72, 67,63,60,67,  65,68,72,77, 72,68,65,72,
        56,60,63,68, 58,62,65,70,  55,59,62,67, 67,62,59,55,
      ],
      lead: [
        72,0,75,0, 79,0,0,75,  77,0,75,72, 68,0,0,0,
        70,0,74,0, 77,0,0,74,  75,0,74,72, 71,0,67,0,
        72,0,75,0, 79,0,84,0,  80,0,79,77, 77,0,75,0,
        75,0,72,68, 74,0,70,74, 79,0,77,74, 71,0,0,0,
      ],
      kick:  [1,0,0,0, 0,0,1,0, 1,0,1,0, 0,0,1,0, 1,0,0,0, 0,0,1,0, 1,0,0,0, 0,1,0,0,
              1,0,0,0, 0,0,1,0, 1,0,1,0, 0,0,1,0, 1,0,0,0, 1,0,0,0, 1,0,1,0, 0,1,0,1],
      snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,0,
              0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,0],
      hat:   [1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,1, 1,0,1,0, 1,1,1,1,
              1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,1, 1,0,1,0, 1,1,1,1],
      leadWave: 'square',
      bassWave: 'sawtooth',
      vol: 0.27,
    },
    cutscene: {
      bpm: 92,
      steps: 32,
      // Tense, brooding minor-key villain monologue theme (C minor / Ab / F#dim / G)
      bass: [
        36,0,0,0, 0,0,0,0,  32,0,0,0, 0,0,0,0,
        30,0,0,0, 0,0,0,0,  31,0,0,0, 31,0,0,0,
      ],
      arp: [
        60,0,63,0, 67,0,63,0,  56,0,60,0, 63,0,60,0,
        54,0,60,0, 63,0,60,0,  55,0,59,0, 62,0,59,0,
      ],
      lead: [
        72,0,0,0, 75,0,74,0,  72,0,0,0, 68,0,0,0,
        66,0,0,0, 72,0,71,0,  67,0,0,0, 0,0,0,0,
      ],
      kick:  [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,1,0],
      snare: [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
      hat:   [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      leadWave: 'triangle',
      bassWave: 'triangle',
      vol: 0.22,
    },
    boss1: {
      bpm: 150,
      steps: 32,
      // Urgent gothic-arcane Boss Phase 1 theme in E minor
      bass: [
        40,40,52,40, 40,40,47,40,  36,36,48,36, 38,38,50,38,
        40,40,52,40, 43,43,55,43,  36,36,48,36, 35,35,47,39,
      ],
      arp: [
        64,67,71,76, 71,67,64,71,  60,64,67,72, 62,66,69,74,
        64,67,71,76, 67,71,74,79,  60,64,67,72, 59,63,66,71,
      ],
      lead: [
        76,0,79,78, 76,0,71,0,  72,0,76,74, 74,0,71,0,
        76,0,79,83, 81,0,79,76, 79,0,76,72, 75,0,71,0,
      ],
      kick:  [1,0,1,0, 0,0,1,0, 1,0,1,0, 0,1,1,0, 1,0,1,0, 0,0,1,0, 1,0,1,0, 1,0,1,0],
      snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,1],
      hat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
      leadWave: 'sawtooth',
      bassWave: 'sawtooth',
      vol: 0.28,
    },
    boss2: {
      bpm: 164,
      steps: 32,
      // Relentless Mech Suit Phase 2 metal-synthwave overdrive in F minor!
      bass: [
        41,41,53,41, 44,41,53,41,  42,42,54,42, 41,41,48,41,
        37,37,49,37, 39,39,51,39,  36,36,48,36, 36,40,43,48,
      ],
      arp: [
        65,68,72,77, 72,68,65,77,  66,70,73,78, 72,68,65,72,
        61,65,68,73, 63,67,70,75,  60,64,67,72, 72,67,64,60,
      ],
      lead: [
        77,0,80,79, 77,80,84,0,  82,0,80,78, 77,0,72,0,
        73,0,77,80, 79,0,82,84,  84,0,80,79, 76,0,72,0,
      ],
      kick:  [1,0,1,1, 0,0,1,0, 1,0,1,1, 0,1,1,0, 1,0,1,1, 0,0,1,0, 1,1,1,0, 1,1,1,0],
      snare: [0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,1,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,1,1],
      hat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
      leadWave: 'sawtooth',
      bassWave: 'sawtooth',
      vol: 0.30,
    },
    stage2: {
      bpm: 130,
      steps: 64,
      // Mysterious driving Desert-Asteroid Phrygian Dominant theme in D (D -> Eb -> C -> D -> Gm -> Eb -> A -> D)
      bass: [
        38,0,38,50, 38,0,39,0,  39,0,39,51, 39,0,43,0,
        36,0,36,48, 36,0,39,0,  38,0,38,50, 38,0,45,0,
        43,0,43,55, 43,0,46,0,  39,0,39,51, 39,0,43,0,
        33,0,33,45, 33,0,37,0,  38,0,38,50, 38,45,39,38,
      ],
      arp: [
        62,63,66,69, 74,69,66,63,  63,67,70,75, 70,67,63,70,
        60,63,67,72, 67,63,60,67,  62,66,69,74, 69,66,62,69,
        67,70,74,79, 74,70,67,74,  63,67,70,75, 70,67,63,70,
        57,61,64,69, 64,61,57,64,  62,66,69,74, 75,74,69,66,
      ],
      lead: [
        74,0,75,0, 78,0,79,0,  78,75,74,0, 75,0,70,0,
        72,0,74,0, 75,0,74,72, 74,0,69,0, 0,0,0,0,
        79,0,81,0, 82,0,79,0,  78,0,75,0, 74,0,75,0,
        73,0,76,0, 79,0,78,76, 74,0,0,0,  69,0,75,0,
      ],
      kick:  [1,0,0,1, 0,0,1,0, 1,0,0,1, 0,0,1,0, 1,0,0,1, 0,0,1,0, 1,0,1,0, 0,1,0,0,
              1,0,0,1, 0,0,1,0, 1,0,0,1, 0,0,1,0, 1,0,0,1, 0,0,1,0, 1,0,1,0, 1,0,1,0],
      snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,0,
              0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,1],
      hat:   [1,0,1,1, 1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,1, 1,1,1,0,
              1,0,1,1, 1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,1, 1,1,1,1],
      leadWave: 'square',
      bassWave: 'sawtooth',
      vol: 0.27,
    },
    lazarus1: {
      bpm: 148,
      steps: 32,
      // Ancient Time-Wizard Lazarus Phase 1 theme in A harmonic minor / Phrygian
      bass: [
        33,33,45,33, 34,34,46,34,  33,33,45,33, 37,37,49,37,
        38,38,50,38, 34,34,46,34,  33,33,45,33, 32,32,44,32,
      ],
      arp: [
        57,60,64,69, 64,60,57,64,  58,62,65,70, 65,62,58,65,
        62,65,69,74, 69,65,62,69,  56,59,64,68, 64,59,56,64,
      ],
      lead: [
        69,0,70,0, 73,0,76,0,  74,0,73,70, 69,0,64,0,
        74,0,77,0, 76,0,74,70, 73,0,69,0,  68,0,71,0,
      ],
      kick:  [1,0,1,0, 0,0,1,0, 1,0,1,0, 0,1,1,0, 1,0,1,0, 0,0,1,0, 1,0,1,0, 1,0,1,0],
      snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,1],
      hat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
      leadWave: 'sawtooth',
      bassWave: 'sawtooth',
      vol: 0.28,
    },
    lazarus2: {
      bpm: 162,
      steps: 32,
      // Blistering Lazarus Paradox Overdrive Phase 2 theme!
      bass: [
        38,38,50,38, 39,38,50,38,  42,42,54,42, 39,39,51,39,
        36,36,48,36, 39,39,51,39,  33,33,45,33, 37,40,45,49,
      ],
      arp: [
        62,66,69,74, 75,74,69,66,  63,67,70,75, 74,70,67,63,
        60,63,67,72, 63,67,70,75,  57,61,64,69, 73,69,64,61,
      ],
      lead: [
        74,0,75,78, 81,0,78,75,  79,0,78,75, 74,0,69,0,
        75,0,79,82, 81,0,79,75,  81,0,78,75, 73,0,76,0,
      ],
      kick:  [1,0,1,1, 0,0,1,0, 1,0,1,1, 0,1,1,0, 1,0,1,1, 0,0,1,0, 1,1,1,0, 1,1,1,0],
      snare: [0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,1,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,1,1],
      hat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
      leadWave: 'sawtooth',
      bassWave: 'sawtooth',
      vol: 0.30,
    },
  };

  class ArcadeAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.bgmEnabled = true;
      this.bgmBus = null;
      this.noiseBuf = null;
      this.currentTrack = null;
      this.pendingTrack = null;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.nextNoteTime = 0;
    }

    _ensureCtx() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (!this.bgmBus) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 3400;
        const gain = this.ctx.createGain();
        gain.gain.value = this.bgmEnabled ? 0.27 : 0.0001;
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        this.bgmFilter = filter;
        this.bgmBus = gain;
      }
      if (!this.noiseBuf) {
        const len = Math.floor(this.ctx.sampleRate * 0.25);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
      }
      return this.ctx;
    }

    ensure() {
      if (!this.enabled) return null;
      const ctx = this._ensureCtx();
      if (!ctx) return null;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      return this.enabled;
    }

    toggleMusic() {
      this.bgmEnabled = !this.bgmEnabled;
      if (this.bgmBus && this.ctx) {
        const track = BGM_TRACKS[this.currentTrack];
        const target = this.bgmEnabled ? (track ? track.vol : 0.25) : 0.0001;
        this.bgmBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
      }
      if (this.bgmEnabled && this.pendingTrack && !this.bgmTimer) {
        this.playTrack(this.pendingTrack);
      }
      return this.bgmEnabled;
    }

    unlockMusic() {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          if (this.bgmEnabled && this.pendingTrack && !this.bgmTimer) {
            this.playTrack(this.pendingTrack);
          }
        }).catch(() => {});
      } else if (this.bgmEnabled && this.pendingTrack && !this.bgmTimer) {
        this.playTrack(this.pendingTrack);
      }
    }

    stopMusic() {
      this.currentTrack = null;
      this.pendingTrack = null;
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    playTrack(name) {
      const track = BGM_TRACKS[name];
      if (!track) {
        this.stopMusic();
        return;
      }
      this.pendingTrack = name;
      if (this.currentTrack === name && this.bgmTimer) return;
      const ctx = this._ensureCtx();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      this.currentTrack = name;
      this.bgmStep = 0;
      this.nextNoteTime = ctx.currentTime + 0.04;
      if (this.bgmBus) {
        this.bgmBus.gain.setTargetAtTime(this.bgmEnabled ? track.vol : 0.0001, ctx.currentTime, 0.08);
      }
      if (this.bgmTimer) clearInterval(this.bgmTimer);
      this.bgmTimer = setInterval(() => this._tickMusic(), 30);
    }

    _tickMusic() {
      if (!this.ctx || !this.currentTrack || !this.bgmEnabled) return;
      if (this.ctx.state !== 'running') return;
      const track = BGM_TRACKS[this.currentTrack];
      if (!track) return;
      const stepDur = 60 / track.bpm / 4; // 16th note
      // Prevent catchup flood after background tab switch
      if (this.nextNoteTime < this.ctx.currentTime - 0.35) {
        this.nextNoteTime = this.ctx.currentTime + 0.03;
      }
      while (this.nextNoteTime < this.ctx.currentTime + 0.14) {
        this._scheduleStep(track, this.bgmStep, this.nextNoteTime, stepDur);
        this.bgmStep = (this.bgmStep + 1) % track.steps;
        this.nextNoteTime += stepDur;
      }
    }

    _scheduleStep(track, step, t, stepDur) {
      const ctx = this.ctx;
      const dest = this.bgmFilter;
      if (!dest) return;

      const bassNote = track.bass[step % track.bass.length];
      if (bassNote) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = track.bassWave || 'sawtooth';
        osc.frequency.setValueAtTime(midiFreq(bassNote), t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.24, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 1.65);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + stepDur * 1.7);
      }

      const arpNote = track.arp[step % track.arp.length];
      if (arpNote) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(midiFreq(arpNote), t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.11, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 1.15);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + stepDur * 1.2);
      }

      const leadNote = track.lead[step % track.lead.length];
      if (leadNote) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = track.leadWave || 'square';
        osc.frequency.setValueAtTime(midiFreq(leadNote), t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 1.9);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + stepDur * 1.95);
      }

      if (track.kick[step % track.kick.length]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.11);
        g.gain.setValueAtTime(0.32, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.13);
      }

      if (track.snare[step % track.snare.length] && this.noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(1100, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        src.connect(hp);
        hp.connect(g);
        g.connect(dest);
        src.start(t);
        src.stop(t + 0.1);
      }

      if (track.hat[step % track.hat.length] && this.noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(5200, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.055, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
        src.connect(hp);
        hp.connect(g);
        g.connect(dest);
        src.start(t);
        src.stop(t + 0.04);
      }
    }

    dialogBlip(villain = true) {
      const f = villain ? 225 + Math.random() * 55 : 420 + Math.random() * 70;
      this.tone(f, f * 0.96, 0.04, villain ? 'sawtooth' : 'triangle', 0.055);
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

    victorySlam() {
      // Massive arcade BOOM impact + bright shimmering golden chord for "VICTORY: LYRA DEFEATED"!
      this.noise(0.42, 0.36, 95);
      this.tone(130, 26, 0.55, 'sawtooth', 0.28);
      this.tone(82, 24, 0.62, 'triangle', 0.26, 0.01);
      // Bright triumphant brass/chime hit on top of the boom
      const hitChord = [523.25, 659.25, 783.99, 1046.5];
      hitChord.forEach((f, i) => {
        this.tone(f, f * 1.005, 0.65, 'triangle', 0.14, 0.04 + i * 0.015);
        this.tone(f * 2, f * 2.01, 0.42, 'sine', 0.07, 0.06 + i * 0.02);
      });
    }

    passOutThud() {
      // Dizzy descend + soft comic thud as Lyra passes out cold
      this.tone(420, 140, 0.22, 'triangle', 0.11);
      this.noise(0.14, 0.18, 220, 0.18);
      this.tone(110, 38, 0.2, 'sine', 0.18, 0.18);
    }

    victoryFanfare() {
      const fanfare = [
        [523, 0.0, 0.14],
        [659, 0.13, 0.14],
        [784, 0.26, 0.16],
        [1046, 0.42, 0.48],
        [784, 0.42, 0.48],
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
