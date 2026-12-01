/**
- Real CC0 Recorded Audio Engine for Burn Notes
- Uses open-source CC0 public domain recordings (Freesound CC0) instead of procedural synthesis,
- with dual Web Audio API + HTML5 <audio> fallback and silent first-touch mobile unlock.
 */
const SILENT_WAV_URI =
  'data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

const SFX_URLS = {
  pick: './assets/sfx/match-pick.mp3',
  scrape: './assets/sfx/match-scrape.mp3',
  flare: './assets/sfx/match-flare.mp3',
  matchFlame: './assets/sfx/match-loop.wav',
  catch: './assets/sfx/paper-catch.mp3',
  rustle: './assets/sfx/paper-rustle.mp3',
  pen: './assets/sfx/pen-write.mp3',
  fire: './assets/sfx/fire-loop.mp3'
};

// Balanced mix anchored to matchFlame (0.30). Tweak any value here to fine-tune individual assets.
const SFX_VOLUMES = {
  pick: 0.34,
  scrapeMin: 0.20,
  scrapeMax: 0.38,
  flare: 0.40,
  matchFlame: 0.30,
  matchFlameHtml: 0.28,
  catch: 0.38,
  rustle: 0.30,
  penMin: 0.10,
  penMax: 0.30,
  fireStart: 0.18,
  fireStartHtml: 0.22,
  fireMin: 0.14,
  fireMax: 0.40
};

class BurnAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = localStorage.getItem('burn_notes_sound') !== 'off';

    this.rawBytes = {};
    this.buffers = {};
    this.decoding = {};
    this.htmlPool = {};
    this.htmlPrimed = false;
    this._primerEl = null;

    this.fireNodes = null;
    this.fireHtmlEl = null;
    this.matchNodes = null;
    this.matchHtmlEl = null;
    this.penNodes = null;
    this.penHtmlEl = null;
    this.penStopTimer = 0;
    this.catchNode = null;
    this.catchHtmlEl = null;

    this.lastScrapeAt = 0;
    this.lastPenAt = 0;
    this.lastCatchAt = 0;

    // Pre-create tiny silent HTML5 <audio> primer for iOS Safari silent-switch / gesture unlock
    try {
      const p = new Audio(SILENT_WAV_URI);
      p.preload = 'auto';
      p.setAttribute('playsinline', '');
      p.playsInline = true;
      this._primerEl = p;
    } catch (_) {}

    // Preload real CC0 audio assets into memory + HTML5 <audio> fallback elements immediately
    this._preloadAll();
  }

  _preloadAll() {
    for (const [key, url] of Object.entries(SFX_URLS)) {
      // 1. HTML5 <audio> fallback element
      try {
        const el = new Audio(url);
        el.preload = 'auto';
        el.setAttribute('playsinline', '');
        el.playsInline = true;
        if (key === 'fire' || key === 'pen' || key === 'matchFlame') {
          el.loop = true;
        }
        this.htmlPool[key] = el;
      } catch (_) {}

      // 2. Fetch raw ArrayBuffer so Web Audio can decode immediately once AudioContext is created
      try {
        fetch(url)
          .then((res) => (res.ok ? res.arrayBuffer() : null))
          .then((buf) => {
            if (!buf) return;
            this.rawBytes[key] = buf;
            if (this.ctx) {
              this._decodeKey(key);
            }
          })
          .catch(() => {});
      } catch (_) {}
    }
  }

  _decodeKey(key) {
    if (!this.ctx || this.buffers[key] || this.decoding[key] || !this.rawBytes[key]) return;
    this.decoding[key] = true;
    // Slice copy because decodeAudioData detaches the passed ArrayBuffer in some browsers
    const copy = this.rawBytes[key].slice(0);
    const onDecoded = (audioBuf) => {
      this.buffers[key] = audioBuf;
      this.decoding[key] = false;
    };
    const onError = () => {
      this.decoding[key] = false;
    };
    try {
      const maybePromise = this.ctx.decodeAudioData(copy, onDecoded, onError);
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then(onDecoded, onError);
      }
    } catch (_) {
      this.decoding[key] = false;
    }
  }

  _decodeAllPending() {
    for (const key of Object.keys(SFX_URLS)) {
      this._decodeKey(key);
    }
  }

  _configureAudioSession() {
    try {
      if (navigator && navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch (_) {}
  }

  init() {
    this._configureAudioSession();
    if (this.ctx) {
      if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
        this.ctx.resume().catch(() => {});
      }
      this._decodeAllPending();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    const gain = this.ctx.createGain();
    gain.gain.value = 1.0;
    gain.connect(this.ctx.destination);
    this.master = gain;
    // A second tap of the same mix feeds the burn video recorder (MediaStreamAudioDestinationNode).
    this.recDest = null;
    this.recGain = null;
    if (this.ctx.createMediaStreamDestination) {
      try {
        this.recDest = this.ctx.createMediaStreamDestination();
        this.recGain = this.ctx.createGain();
        this.recGain.gain.value = 1.0;
        gain.connect(this.recGain);
        this.recGain.connect(this.recDest);
      } catch (_) {
        this.recDest = null;
        this.recGain = null;
      }
    }
    this._decodeAllPending();
  }

  /** Audio tracks of the recorder tap (empty if Web Audio recording isn't available). */
  recordTracks() {
    if (!this.recDest || !this.recGain) return [];
    try {
      const now = this.ctx.currentTime;
      this.recGain.gain.cancelScheduledValues(now);
      this.recGain.gain.setValueAtTime(1.0, now);
      return this.recDest.stream.getAudioTracks();
    } catch (_) {
      return [];
    }
  }

  /** Fades the recorded sound out (the speakers are not affected). */
  fadeRecording(seconds = 1.2) {
    if (!this.recGain || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      this.recGain.gain.cancelScheduledValues(now);
      this.recGain.gain.setValueAtTime(this.recGain.gain.value, now);
      this.recGain.gain.setTargetAtTime(0.0001, now, Math.max(0.05, seconds / 3));
    } catch (_) {}
  }

  /**
- Silently unlocks mobile audio on the first touch/pointer gesture:
- - Sets navigator.audioSession.type = 'playback' (iOS 17+ bypasses silent switch)
- - Plays a 0.01s silent HTML5 WAV (wakes iOS Safari media audio session)
- - Calls audioContext.resume() + plays a 0.01s silent Web Audio AudioBuffer
   */
  unlock() {
    this.init();

    if (!this.htmlPrimed && this._primerEl) {
      try {
        this._primerEl.currentTime = 0;
        const p = this._primerEl.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            this.htmlPrimed = true;
          }).catch(() => {});
        } else {
          this.htmlPrimed = true;
        }
      } catch (_) {}
    }

    if (!this.ctx) return null;
    let resumePromise = null;
    try {
      if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
        resumePromise = this.ctx.resume().catch(() => {});
      }
      const sr = this.ctx.sampleRate || 44100;
      const frameCount = Math.max(1, Math.round(sr * 0.01));
      const silentBuf = this.ctx.createBuffer(1, frameCount, sr);
      const src = this.ctx.createBufferSource();
      src.buffer = silentBuf;
      const g = this.ctx.createGain();
      g.gain.value = 0;
      src.connect(g);
      g.connect(this.ctx.destination);
      src.start(0);
      src.stop(this.ctx.currentTime + 0.012);
    } catch (_) {}
    return resumePromise;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    try {
      localStorage.setItem('burn_notes_sound', this.enabled ? 'on' : 'off');
    } catch (_) {}
    if (!this.enabled) {
      this.stopMatchFlame();
      this.stopFire();
      this._stopPenImmediate();
      this._stopCatchImmediate();
    }
  }

  _playOneShot(key, { volume = 0.4, rate = 1.0, offset = 0, duration = 0 } = {}) {
    if (!this.enabled) return;
    this.init();

    // Prefer zero-latency Web Audio when AudioContext is running and decoded buffer is ready
    if (this.ctx && this.ctx.state === 'running' && this.buffers[key]) {
      try {
        const buf = this.buffers[key];
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = rate;

        const gain = this.ctx.createGain();
        gain.gain.value = volume;

        src.connect(gain);
        gain.connect(this.master || this.ctx.destination);

        const safeOff = Math.max(0, Math.min(offset, Math.max(0, buf.duration - 0.05)));
        if (duration > 0) {
          src.start(0, safeOff, duration);
        } else {
          src.start(0, safeOff);
        }
        return;
      } catch (_) {}
    }

    // Immediate native HTML5 <audio> fallback (works even on first touch before decode completes!)
    const baseEl = this.htmlPool[key];
    if (!baseEl) return;
    try {
      const el = baseEl.paused ? baseEl : baseEl.cloneNode(true);
      el.playsInline = true;
      el.volume = Math.max(0, Math.min(1, volume));
      el.playbackRate = rate;
      el.currentTime = offset > 0 ? offset : 0;
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      if (duration > 0) {
        setTimeout(() => {
          try {
            el.pause();
          } catch (_) {}
        }, Math.round(duration * 1000));
      }
    } catch (_) {}
  }

  playPaperRustle() {
    this._playOneShot('rustle', {
      volume: SFX_VOLUMES.rustle,
      rate: 0.96 + Math.random() * 0.08
    });
  }

  playPickMatch() {
    this._playOneShot('pick', {
      volume: SFX_VOLUMES.pick,
      rate: 0.94 + Math.random() * 0.12
    });
  }

  /**
- Plays real pen-on-paper writing recording continuously while stroking, fading cleanly on pause
   */
  playPenScratch(normSpeed = 0.4) {
    if (!this.enabled) return;
    this.init();

    const nowMs = performance.now();
    this.lastPenAt = nowMs;
    const clampedSpeed = Math.max(0, Math.min(1, normSpeed));
    const targetVol =
      SFX_VOLUMES.penMin + clampedSpeed * (SFX_VOLUMES.penMax - SFX_VOLUMES.penMin);

    if (this.ctx && this.ctx.state === 'running' && this.buffers.pen) {
      if (!this.penNodes) {
        try {
          const src = this.ctx.createBufferSource();
          src.buffer = this.buffers.pen;
          src.loop = true;
          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
          src.connect(gain);
          gain.connect(this.master || this.ctx.destination);
          src.start(0, Math.random() * Math.max(0.1, this.buffers.pen.duration - 0.5));
          this.penNodes = { src, gain };
        } catch (_) {}
      }
      if (this.penNodes) {
        const t = this.ctx.currentTime;
        this.penNodes.src.playbackRate.setTargetAtTime(0.9 + clampedSpeed * 0.28, t, 0.05);
        this.penNodes.gain.gain.setTargetAtTime(targetVol, t, 0.03);
      }
    } else if (this.htmlPool.pen) {
      const el = this.htmlPool.pen;
      this.penHtmlEl = el;
      try {
        el.volume = targetVol;
        if (el.paused) {
          const p = el.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      } catch (_) {}
    }

    clearTimeout(this.penStopTimer);
    this.penStopTimer = setTimeout(() => {
      if (performance.now() - this.lastPenAt >= 90) {
        this._fadePenOut();
      }
    }, 115);
  }

  _fadePenOut() {
    if (this.penNodes && this.ctx) {
      try {
        this.penNodes.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.045);
      } catch (_) {}
    }
    if (this.penHtmlEl) {
      try {
        this.penHtmlEl.pause();
      } catch (_) {}
    }
  }

  _stopPenImmediate() {
    clearTimeout(this.penStopTimer);
    if (this.penNodes) {
      try {
        this.penNodes.src.stop();
        this.penNodes.src.disconnect();
      } catch (_) {}
      this.penNodes = null;
    }
    if (this.penHtmlEl) {
      try {
        this.penHtmlEl.pause();
      } catch (_) {}
      this.penHtmlEl = null;
    }
  }

  _stopCatchImmediate() {
    if (this.catchNode) {
      const prev = this.catchNode;
      this.catchNode = null;
      try {
        prev.src.stop();
        prev.src.disconnect();
      } catch (_) {}
    }
    if (this.catchHtmlEl) {
      const el = this.catchHtmlEl;
      this.catchHtmlEl = null;
      try {
        el.pause();
        el.currentTime = 0;
      } catch (_) {}
    }
  }

  playStrikerScrape(normSpeed = 0.6) {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastScrapeAt < 130) return;
    this.lastScrapeAt = nowMs;
    const clampedSpeed = Math.max(0, Math.min(1, normSpeed));
    const vol =
      SFX_VOLUMES.scrapeMin + clampedSpeed * (SFX_VOLUMES.scrapeMax - SFX_VOLUMES.scrapeMin);
    this._playOneShot('scrape', {
      volume: vol,
      rate: 0.92 + clampedSpeed * 0.22,
      duration: 0.22
    });
  }

  playMatchFlare() {
    if (!this.enabled) return;
    this._playOneShot('flare', {
      volume: SFX_VOLUMES.flare,
      rate: 0.98 + Math.random() * 0.05
    });
    this.startMatchFlame();
  }

  startMatchFlame() {
    if (!this.enabled) return;
    this.init();
    if (this.matchNodes || this.matchHtmlEl) return;

    if (this.ctx && this.ctx.state === 'running' && this.buffers.matchFlame) {
      try {
        const now = this.ctx.currentTime;
        const buf = this.buffers.matchFlame;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.setTargetAtTime(SFX_VOLUMES.matchFlame, now, 0.18);

        src.connect(gain);
        gain.connect(this.master || this.ctx.destination);
        const startOff = buf.duration > 1.2 ? Math.random() * (buf.duration - 0.5) : 0;
        src.start(now, startOff);
        this.matchNodes = { src, gain };
        return;
      } catch (_) {}
    }

    if (this.htmlPool.matchFlame) {
      try {
        const el = this.htmlPool.matchFlame;
        el.loop = true;
        el.playsInline = true;
        el.currentTime = 0;
        el.volume = SFX_VOLUMES.matchFlameHtml;
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        this.matchHtmlEl = el;
      } catch (_) {}
    }
  }

  stopMatchFlame() {
    if (this.matchNodes && this.ctx) {
      const nodes = this.matchNodes;
      this.matchNodes = null;
      try {
        nodes.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
        setTimeout(() => {
          try {
            nodes.src.stop();
            nodes.src.disconnect();
          } catch (_) {}
        }, 320);
      } catch (_) {}
    } else {
      this.matchNodes = null;
    }

    if (this.matchHtmlEl) {
      const el = this.matchHtmlEl;
      this.matchHtmlEl = null;
      try {
        el.pause();
        el.currentTime = 0;
      } catch (_) {}
    }
  }

  playPaperCatch() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    // Cooldown prevents 60fps audio stacking/comb-filtering when dragging a lit match across paper
    if (nowMs - this.lastCatchAt < 750) return;
    this.lastCatchAt = nowMs;

    this.init();

    const volume = SFX_VOLUMES.catch;
    const rate = 0.96 + Math.random() * 0.08;

    if (this.ctx && this.ctx.state === 'running' && this.buffers.catch) {
      if (this.catchNode) {
        const prev = this.catchNode;
        this.catchNode = null;
        try {
          const t = this.ctx.currentTime;
          prev.gain.gain.cancelScheduledValues(t);
          prev.gain.gain.setTargetAtTime(0.0001, t, 0.025);
          setTimeout(() => {
            try {
              prev.src.stop();
              prev.src.disconnect();
            } catch (_) {}
          }, 120);
        } catch (_) {}
      }

      try {
        const buf = this.buffers.catch;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = rate;

        const gain = this.ctx.createGain();
        gain.gain.value = volume;

        src.connect(gain);
        gain.connect(this.master || this.ctx.destination);

        const entry = { src, gain };
        this.catchNode = entry;
        src.onended = () => {
          if (this.catchNode === entry) this.catchNode = null;
        };
        src.start(0);
        return;
      } catch (_) {}
    }

    // HTML5 <audio> fallback: reuse a single element cleanly instead of cloning endlessly
    const el = this.htmlPool.catch;
    if (!el) return;
    try {
      el.pause();
      el.currentTime = 0;
      el.playsInline = true;
      el.volume = volume;
      el.playbackRate = rate;
      this.catchHtmlEl = el;
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  }

  startFire() {
    if (!this.enabled) return;
    this.init();
    if (this.fireNodes || this.fireHtmlEl) return;

    // Smoothly hand off from the small match flame to the paper-burning loop
    this.stopMatchFlame();

    if (this.ctx && this.ctx.state === 'running' && this.buffers.fire) {
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.buffers.fire;
        src.loop = true;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.setTargetAtTime(SFX_VOLUMES.fireStart, now, 0.15);

        src.connect(gain);
        gain.connect(this.master || this.ctx.destination);
        src.start(now, Math.random() * Math.max(0.1, this.buffers.fire.duration - 1));
        this.fireNodes = { src, gain };
        return;
      } catch (_) {}
    }

    if (this.htmlPool.fire) {
      try {
        const el = this.htmlPool.fire;
        el.loop = true;
        el.playsInline = true;
        el.volume = SFX_VOLUMES.fireStartHtml;
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        this.fireHtmlEl = el;
      } catch (_) {}
    }
  }

  updateFire(intensity, _dt) {
    if (!this.enabled) return;
    const clamped = Math.max(0, Math.min(1, intensity));

    if (clamped > 0.01 && !this.fireNodes && !this.fireHtmlEl) {
      this.startFire();
    }

    const targetVol =
      SFX_VOLUMES.fireMin + clamped * (SFX_VOLUMES.fireMax - SFX_VOLUMES.fireMin);
    if (this.fireNodes && this.ctx) {
      try {
        this.fireNodes.gain.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.1);
      } catch (_) {}
    } else if (this.fireHtmlEl) {
      try {
        this.fireHtmlEl.volume = Math.max(0.05, Math.min(1, targetVol));
      } catch (_) {}
    }
  }

  stopFire() {
    if (this.fireNodes && this.ctx) {
      const nodes = this.fireNodes;
      this.fireNodes = null;
      try {
        nodes.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.14);
        setTimeout(() => {
          try {
            nodes.src.stop();
            nodes.src.disconnect();
          } catch (_) {}
        }, 480);
      } catch (_) {}
    } else {
      this.fireNodes = null;
    }

    if (this.fireHtmlEl) {
      const el = this.fireHtmlEl;
      this.fireHtmlEl = null;
      try {
        el.pause();
        el.currentTime = 0;
      } catch (_) {}
    }
  }
}

window.BurnAudio = BurnAudio;