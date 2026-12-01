/* Ambient Breath audio.
   Five ambient tracks are CC0 field recordings (assets/sounds, see CREDITS.md); brown noise is synthesized. Every
   buffer's tail is cross-faded into its head at load time, so each loop is seamless. If a recording can't be
   loaded, a synthesized stand-in is used instead. A soft bell marks breath phases, and an
   optional "breath bus" swells the mix on the inhale and lets it ebb on the exhale. */
(function () {
  "use strict";

  var TRACKS = [
    { id: "rain", name: "Rain", seconds: 16, level: 1.5, file: "rain.mp3" },
    { id: "fire", name: "Fire", seconds: 17, level: 1.5, file: "fire.mp3" },
    { id: "water", name: "Water", seconds: 26, level: 1.5, file: "water.mp3" },
    { id: "wind", name: "Wind", seconds: 22, level: 1.5, file: "wind.mp3" },
    { id: "night", name: "Night", seconds: 19, level: 1.1, file: "night.mp3" },
    { id: "brown", name: "Brown Noise", seconds: 14, level: 0.32 }
  ];

  // ---- small DSP helpers -------------------------------------------------------------------------------------
  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function Biquad(type, f, q, sr) { this.x1 = this.x2 = this.y1 = this.y2 = 0; this.set(type, f, q, sr); }
  Biquad.prototype.set = function (type, f, q, sr) {
    var w = 2 * Math.PI * Math.min(f, sr * 0.45) / sr, c = Math.cos(w), s = Math.sin(w), a = s / (2 * q), b0, b1, b2;
    if (type === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
    else if (type === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
    else { b0 = a; b1 = 0; b2 = -a; }
    var a0 = 1 + a;
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = -2 * c / a0; this.a2 = (1 - a) / a0;
  };
  Biquad.prototype.run = function (x) {
    var y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  };

  // Chamberlin state-variable filter: cheap enough to retune every sample (used below 2 kHz).
  function SVF() { this.l = 0; this.b = 0; }
  SVF.prototype.run = function (x, f, damp) {
    var h = x - this.l - damp * this.b;
    this.b += f * h; this.l += f * this.b;
  };
  function svfF(fc, sr) { return 2 * Math.sin(Math.PI * Math.min(fc, sr / 8) / sr); }

  // Smooth random control signal (cosine-interpolated random knots, `hz` knots per second), range 0..1.
  function Smooth(r, hz) { this.r = r; this.hz = hz; this.a = r(); this.b = r(); this.p = r(); }
  Smooth.prototype.step = function (dt) {
    this.p += dt * this.hz;
    while (this.p >= 1) { this.p -= 1; this.a = this.b; this.b = this.r(); }
    return this.a + (this.b - this.a) * (1 - Math.cos(Math.PI * this.p)) / 2;
  };

  // Adds a decaying, band-passed noise burst (a droplet, a crackle) into both channels.
  function burst(ch, N, sr, r, at, amp, f, q, tau, pan) {
    var bq = new Biquad("bp", f, q, sr), d = Math.exp(-1 / (tau * sr)), env = 1;
    var len = Math.min(Math.floor(tau * sr * 7), N - at), gl = amp * (1 - pan * 0.75), gr = amp * (0.25 + pan * 0.75);
    var L = ch[0], R = ch[1];
    for (var n = 0; n < len; n++) {
      var y = bq.run((r() * 2 - 1) * env);
      L[at + n] += y * gl; R[at + n] += y * gr;
      env *= d;
    }
  }

  // ---- generators: fill(ch, N, sr, r) writes N stereo samples ------------------------------------------------
  var GEN = {
    brown: function (ch, N, sr, r) {
      for (var c = 0; c < 2; c++) {
        var out = ch[c], b = 0, prev = 0, hp = 0;
        for (var i = -sr; i < N; i++) {
          b = (b + 0.02 * (r() * 2 - 1)) / 1.02;
          var y = b - prev + 0.9995 * hp; prev = b; hp = y;
          if (i >= 0) out[i] = y;
        }
      }
    },

    rain: function (ch, N, sr, r) {
      for (var c = 0; c < 2; c++) {
        var out = ch[c], hp = new Biquad("hp", 450, 0.7, sr), lp = new Biquad("lp", 6800, 0.6, sr);
        var body = new Biquad("lp", 700, 0.7, sr), mod = new Smooth(r, 0.35), dt = 1 / sr;
        for (var i = -sr; i < N; i++) {
          var w = r() * 2 - 1, v = lp.run(hp.run(w)) * 0.34 + body.run(w) * 0.22;
          v *= 0.82 + 0.3 * mod.step(dt);
          if (i >= 0) out[i] = v;
        }
      }
      var drops = Math.floor(N / sr * 320);
      for (var k = 0; k < drops; k++) {
        var near = r() < 0.06;
        burst(ch, N, sr, r, Math.floor(r() * N), near ? 0.35 + 0.5 * r() : 0.05 + 0.22 * Math.pow(r(), 2),
          near ? 900 + r() * 2200 : 1700 + r() * 5200, near ? 4 : 2.2, near ? 0.004 + 0.006 * r() : 0.0015 + 0.004 * r(), r());
      }
    },

    fire: function (ch, N, sr, r) {
      var dt = 1 / sr, swell = new Smooth(r, 0.18);
      var gL = new Smooth(r, 1.3), gR = new Smooth(r, 1.1);
      var lpL = new Biquad("lp", 320, 0.8, sr), lpR = new Biquad("lp", 320, 0.8, sr);
      var hsL = new Biquad("hp", 2600, 0.7, sr), hsR = new Biquad("hp", 2600, 0.7, sr);
      var bL = 0, bR = 0;
      for (var i = -sr; i < N; i++) {
        bL = (bL + 0.02 * (r() * 2 - 1)) / 1.02; bR = (bR + 0.02 * (r() * 2 - 1)) / 1.02;
        var s = 0.55 + 0.45 * swell.step(dt);
        var yl = lpL.run(bL) * 6 * s * (0.55 + 0.45 * gL.step(dt)) + hsL.run(r() * 2 - 1) * 0.018 * s;
        var yr = lpR.run(bR) * 6 * s * (0.55 + 0.45 * gR.step(dt)) + hsR.run(r() * 2 - 1) * 0.018 * s;
        if (i >= 0) { ch[0][i] = yl; ch[1][i] = yr; }
      }
      var secs = N / sr, k, at, m, n;
      // crackle clusters: a few dry clicks within ~40 ms
      for (k = Math.floor(secs * 9); k > 0; k--) {
        at = Math.floor(r() * N); m = 1 + Math.floor(r() * 5);
        var pan = 0.3 + 0.4 * r(), base = 0.15 + 0.5 * Math.pow(r(), 2);
        for (n = 0; n < m; n++) {
          var o = at + Math.floor(r() * 0.045 * sr);
          if (o < N) burst(ch, N, sr, r, o, base * (0.5 + r()), 1400 + r() * 4200, 1.3, 0.0002 + 0.0007 * r(), pan);
        }
      }
      // deeper pops of sap and settling wood
      for (k = Math.floor(secs * 0.7); k > 0; k--) {
        at = Math.floor(r() * N);
        burst(ch, N, sr, r, at, 0.5 + 0.5 * r(), 350 + r() * 700, 3, 0.004 + 0.006 * r(), 0.3 + 0.4 * r());
      }
    },

    water: function (ch, N, sr, r) {
      // gentle shore waves: swell envelopes drive the brightness and loudness of filtered noise
      var env = new Float32Array(N), t = -4 * sr;
      while (t < N) {
        var rise = (1.8 + 1.2 * r()) * sr, tau = (1.4 + 1.4 * r()) * sr, peak = 0.55 + 0.45 * r(), end = Math.min(N, t + rise + tau * 5);
        for (var i = Math.max(0, Math.floor(t)); i < end; i++) {
          var x = i - t, e = x < rise ? Math.pow(Math.sin(x / rise * Math.PI / 2), 2) : Math.exp(-(x - rise) / tau);
          env[i] += e * peak;
        }
        t += (4.2 + 3.4 * r()) * sr;
      }
      for (var c = 0; c < 2; c++) {
        var out = ch[c], svf = new SVF(), lap = new Biquad("bp", 1300, 1.2, sr), bed = new Biquad("lp", 380, 0.7, sr), b = 0;
        var f = svfF(400, sr), shift = c ? Math.floor(0.03 * sr) : 0;
        for (var j = -sr; j < N; j++) {
          var e2 = j >= 0 ? env[Math.min(N - 1, j + shift)] : 0, w = r() * 2 - 1;
          if ((j & 15) === 0) f = svfF(220 + 1500 * Math.min(1, e2), sr);
          svf.run(w, f, 1.1);
          b = (b + 0.02 * w) / 1.02;
          var v = svf.l * (0.12 + 0.8 * e2) + lap.run(w) * 0.05 * e2 * e2 + bed.run(b) * 1.2;
          if (j >= 0) out[j] = v;
        }
      }
    },

    wind: function (ch, N, sr, r) {
      var dt = 1 / sr, gust = new Smooth(r, 0.11), gust2 = new Smooth(r, 0.37);
      var st = [], c;
      for (c = 0; c < 2; c++) st.push({ a: new SVF(), w: new SVF(), fa: new Smooth(r, 0.17), fw: new Smooth(r, 0.09), low: new Biquad("lp", 140, 0.7, sr), b: 0, f1: 0, f2: 0 });
      for (var i = -sr; i < N; i++) {
        var g = Math.pow(gust.step(dt), 1.4) * 0.8 + 0.2 * gust2.step(dt);
        for (c = 0; c < 2; c++) {
          var s = st[c], w = r() * 2 - 1;
          if ((i & 15) === 0) { s.f1 = svfF(260 + 520 * s.fa.step(dt * 16) + 300 * g, sr); s.f2 = svfF(620 + 700 * s.fw.step(dt * 16), sr); }
          s.a.run(w, s.f1, 0.7); s.w.run(w, s.f2, 0.12);
          s.b = (s.b + 0.02 * w) / 1.02;
          var v = s.a.b * (0.25 + 0.95 * g) + s.w.b * 0.035 * g * g + s.low.run(s.b) * (2 + 3 * g);
          if (i >= 0) ch[c][i] = v;
        }
      }
    },

    night: function (ch, N, sr, r) {
      var c, i;
      for (c = 0; c < 2; c++) {
        var out = ch[c], lp = new Biquad("lp", 260, 0.7, sr), air = new Biquad("bp", 5200, 0.8, sr), b = 0;
        for (i = -sr; i < N; i++) {
          var w = r() * 2 - 1; b = (b + 0.02 * w) / 1.02;
          var v = lp.run(b) * 1.4 + air.run(w) * 0.006;
          if (i >= 0) out[i] = v;
        }
      }
      // crickets: short trains of sine pulses; three close singers and a distant chorus
      for (var k = 0; k < 11; k++) {
        var near = k < 3, f = 4100 + r() * 1300, period = 0.45 + r() * 0.6, pulses = 2 + Math.floor(r() * 3);
        var plen = (0.011 + 0.008 * r()) * sr, gap = (0.026 + 0.014 * r()) * sr, amp = near ? 0.05 + 0.05 * r() : 0.008 + 0.014 * r();
        var pan = r(), gl = 1 - pan * 0.8, gr = 0.2 + pan * 0.8, t = r() * period * sr, ph = 0, inc = 2 * Math.PI * f / sr;
        var rest = 0;
        while (t < N) {
          if (rest > 0) rest--;
          else if (r() < 0.06) rest = 2 + Math.floor(r() * 6);
          else {
            for (var p = 0; p < pulses; p++) {
              var s0 = Math.floor(t + p * gap);
              for (i = 0; i < plen && s0 + i < N; i++) {
                var e = Math.sin(Math.PI * i / plen), y = Math.sin(ph + i * inc) * e * e * amp;
                ch[0][s0 + i] += y * gl; ch[1][s0 + i] += y * gr;
              }
              ph += plen * inc;
            }
          }
          t += period * sr * (0.9 + 0.2 * r());
        }
      }
    }
  };

  // Renders `seconds` of a track plus a tail, cross-fades the tail into the head and normalises loudness.
  function renderLoop(ctx, track) {
    var sr = ctx.sampleRate, L = Math.round(track.seconds * sr), X = Math.round(2.5 * sr), N = L + X;
    var ch = [new Float32Array(N), new Float32Array(N)];
    GEN[track.id](ch, N, sr, rng(track.id.charCodeAt(0) * 7919 + track.id.length * 104729));
    var sum = 0, c, i;
    for (c = 0; c < 2; c++) for (i = 0; i < L; i += 4) sum += ch[c][i] * ch[c][i];
    var rms = Math.sqrt(sum / (L / 2)) || 1, gain = 0.16 / rms;
    var buf = ctx.createBuffer(2, L, sr);
    for (c = 0; c < 2; c++) {
      var src = ch[c], out = buf.getChannelData(c);
      for (i = 0; i < L; i++) out[i] = src[i];
      for (i = 0; i < X; i++) {
        var p = i / X;
        out[i] = src[i] * Math.sin(p * Math.PI / 2) + src[L + i] * Math.cos(p * Math.PI / 2);
      }
      for (i = 0; i < L; i++) { var v = out[i] * gain; out[i] = v > 0.9 ? 0.9 + (v - 0.9) * 0.2 : v < -0.9 ? -0.9 + (v + 0.9) * 0.2 : v; }
    }
    return buf;
  }

  // Recording -> seamless loop: cross-fade the last X seconds into the first X seconds (equal power).
  function loopify(ctx, src, X) {
    var sr = src.sampleRate, N = src.length, Xn = Math.min(Math.round(X * sr), Math.floor(N / 3)), L = N - Xn;
    var buf = ctx.createBuffer(2, L, sr);
    for (var c = 0; c < 2; c++) {
      var a = src.getChannelData(Math.min(c, src.numberOfChannels - 1)), out = buf.getChannelData(c);
      for (var i = 0; i < L; i++) out[i] = a[i];
      for (i = 0; i < Xn; i++) {
        var p = i / Xn;
        out[i] = a[i] * Math.sin(p * Math.PI / 2) + a[L + i] * Math.cos(p * Math.PI / 2);
      }
    }
    return buf;
  }
  function loadFile(ctx, t) {
    return fetch(SOUND_DIR + t.file).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (ab) {
        return new Promise(function (resolve, reject) {
          var pr = ctx.decodeAudioData(ab, resolve, reject);
          if (pr && pr.then) pr.then(resolve, reject);
        });
      })
      .then(function (decoded) { return loopify(ctx, decoded, 2); });
  }
  var SOUND_DIR = (document.currentScript && document.currentScript.src ? new URL("../assets/sounds/", document.currentScript.src).href : "assets/sounds/");

  // ---- engine ---------------------------------------------------------------------------------------------------
  var CHIME = { in: 523.25, in2: 659.25, hold: 392.0, out: 329.63 };

  function Engine() {
    this.ctx = null; this.vol = {}; this.nodes = {}; this.queue = []; this.busy = false;
    this.muted = false; this.linkLevel = 1;
    var self = this;
    TRACKS.forEach(function (t) { self.vol[t.id] = 0; });
  }

  Engine.prototype.start = function () {
    if (this.ctx) { this.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = this.ctx = new AC({ latencyHint: "playback" });
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.02; comp.release.value = 0.4;
    comp.connect(ctx.destination);
    this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(comp);
    this.breath = ctx.createGain(); this.breath.gain.value = 1; this.breath.connect(this.master);
    this.chimeBus = ctx.createGain(); this.chimeBus.gain.value = 1; this.chimeBus.connect(this.master);
    this.master.gain.setTargetAtTime(this.muted ? 0 : 1, ctx.currentTime, 0.6);
    var self = this;
    TRACKS.forEach(function (t) { if (self.vol[t.id] > 0) self.ensure(t.id); });
    this.resume();
  };

  Engine.prototype.resume = function () {
    if (this.ctx && this.ctx.state !== "running") this.ctx.resume().catch(function () {});
  };

  Engine.prototype.running = function () { return !!this.ctx && this.ctx.state === "running"; };
  Engine.prototype.now = function () { return this.ctx ? this.ctx.currentTime : 0; };

  function trackGain(t, v) { return Math.pow(v / 100, 1.6) * t.level; }

  Engine.prototype.setVolume = function (id, v) {
    this.vol[id] = v;
    if (!this.ctx) return;
    var n = this.nodes[id], t = TRACKS.filter(function (x) { return x.id === id; })[0];
    if (n) n.gain.gain.setTargetAtTime(trackGain(t, v), this.ctx.currentTime, 0.08);
    else if (v > 0) this.ensure(id);
  };

  // Builds a track's buffer (one at a time, off the current event) and starts it with a short fade-in.
  Engine.prototype.ensure = function (id) {
    if (this.nodes[id] || this.queue.indexOf(id) >= 0) return;
    this.queue.push(id);
    this.pump();
  };
  Engine.prototype.pump = function () {
    if (this.busy || !this.queue.length) return;
    this.busy = true;
    var self = this;
    var id = self.queue.shift(), t = TRACKS.filter(function (x) { return x.id === id; })[0], ctx = self.ctx;
    function play(buf) {
      try {
        var src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = buf; src.loop = true;
        g.gain.value = 0; src.connect(g); g.connect(self.breath);
        src.start(ctx.currentTime + 0.02, Math.random() * buf.duration * 0.9);
        g.gain.setTargetAtTime(trackGain(t, self.vol[id]), ctx.currentTime + 0.02, 0.5);
        self.nodes[id] = { src: src, gain: g };
      } catch (e) { /* audio unavailable: stay silent */ }
      self.busy = false;
      self.pump();
    }
    function synth() { setTimeout(function () { var b = null; try { b = renderLoop(ctx, t); } catch (e) {} if (b) play(b); else { self.busy = false; self.pump(); } }, 30); }
    if (t.file && window.fetch) loadFile(ctx, t).then(play, synth);
    else synth();
  };

  Engine.prototype.setMuted = function (m) {
    this.muted = m;
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.25);
  };

  // Breath bus: 1.0 at full inhale, `floor` at the end of an exhale. Ramps follow the same cosine ease as the visuals.
  var FLOOR = 0.42;
  function bg(level) { return FLOOR + (1 - FLOOR) * level; }
  Engine.prototype.breathRamp = function (t0, l0, t1, l1) {
    if (!this.ctx) return;
    var g = this.breath.gain, steps = 6;
    g.setValueAtTime(bg(l0), t0);
    for (var k = 1; k <= steps; k++) {
      var p = k / steps, e = 0.5 - 0.5 * Math.cos(Math.PI * p);
      g.linearRampToValueAtTime(bg(l0 + (l1 - l0) * e), t0 + (t1 - t0) * p);
    }
  };
  Engine.prototype.breathReset = function (level) {
    if (!this.ctx) return;
    var g = this.breath.gain, now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setTargetAtTime(level == null ? 1 : bg(level), now, 0.3);
  };

  // A soft bell: sine partials, quick attack, long decay; pitch tells the phase apart with eyes closed.
  Engine.prototype.chime = function (kind, when) {
    if (!this.ctx || !CHIME[kind]) return;
    var ctx = this.ctx, f = CHIME[kind], out = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 2400;
    out.gain.setValueAtTime(0, when);
    out.gain.linearRampToValueAtTime(0.11, when + 0.025);
    out.gain.exponentialRampToValueAtTime(0.0008, when + 2.8);
    out.connect(lp); lp.connect(this.chimeBus);
    [[1, 1], [2.005, 0.22], [3.01, 0.06]].forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f * p[0]; g.gain.value = p[1];
      o.connect(g); g.connect(out);
      o.start(when); o.stop(when + 3);
    });
  };

  window.AmbientAudio = { TRACKS: TRACKS, Engine: Engine };
})();
