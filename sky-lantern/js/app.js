/* Sky Lanterns (放飞孔明灯): draw or write a wish on a paper lantern, strike a match, light the lantern's fuel
   and release it into a night sky that fills with lanterns while fireworks burst on the beats of a real
   fireworks recording. The whole session, from the first stroke until the lantern disappears, is recorded
   from the canvas (picture) and the Web Audio mix (sound) with MediaRecorder, and can be downloaded at the end.
   Nothing is uploaded; only a released-lanterns count and preferences are kept in localStorage. */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  };
  var reduceMotion = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isMobile = isIOS || /android|mobile/i.test(navigator.userAgent);

  /* ------------------------------------------------------------------ i18n */
  var TEXT = {
    zh: {
      title: "放飞孔明灯", install: "安装", rec: "录制中",
      soundOn: "声音：开", soundOff: "声音：关",
      rice: "米白", red: "朱红", gold: "金黄",
      boxLabel: "安全火柴",
      hintDraw: "用手指在孔明灯上写下心愿，或者画点什么",
      hintEmpty: "先在孔明灯上写点什么吧",
      hintReady: "写好了？按住火柴，在火柴盒顶部的磷面上快速划一下",
      hintStrike: "再快一点，用力划过深色的磷面",
      hintLit: "点着了！把火苗移到灯底中间的燃料块上",
      hintHold: "让火苗在燃料块上停一会儿……",
      hintOut: "火柴灭了，再拿一根",
      hintWarm: "热气正在充满孔明灯……",
      hintFly: "去吧，带着心愿飞向夜空",
      again: "再放飞一盏", download: "下载刚才的视频", share: "保存 / 分享视频",
      shareVideo: "分享视频", shareLink: "分享链接", copyLink: "复制链接", copied: "链接已复制", copyFail: "没能复制链接",
      shareFail: "分享没有成功，可以先下载视频。",
      appHint: "抖音、小红书、Instagram、TikTok、微信：下载视频后在 App 里发布即可。",
      shareText: "我放飞了一盏写着心愿的孔明灯，你也来放一盏吧：",
      making: "视频生成中……", noRec: "这个浏览器不支持录制视频，换用新版 Chrome 或 Safari 试试。",
      recFail: "视频没有录制成功。",
      videoInfo: function (sec, mb, fmt) { return "视频 " + sec + " 秒 · " + mb + " MB · " + fmt; },
      count: function (n) { return "你已经放飞了 " + n + " 盏孔明灯"; },
      sub: function (n) { return "这是你放飞的第 " + n + " 盏孔明灯"; },
      lines: ["心愿已经飞上夜空了", "愿你所念，皆有回响", "灯火会替你记得", "愿望，正在路上",
        "满天灯火，一盏是你的", "愿此去平安，愿所求皆得"],
      caption: "愿 所 念 皆 成",
      about: "在孔明灯上写下心愿、画上喜欢的图案，划一根火柴点亮灯底的燃料，看它带着热气缓缓升起，和满天的孔明灯、烟花一起飞向夜空。整个过程会自动录成视频，最后可以下载保存。",
      howTitle: "怎么玩",
      how1: "在孔明灯的灯纸上用手指或鼠标写字、画画。上方可以换灯纸颜色、墨色和笔粗细。",
      how2: "按住火柴盒里的火柴，在顶部深色的磷面上快速划一下，把火柴划着。",
      how3: "把燃着的火柴移到灯底中间的燃料块上，停一会儿就能点燃。",
      how4: "孔明灯升空后，满天灯火和烟花会一起放飞。结束后可以下载刚才的视频，或再放飞一盏。",
      installTitle: "安装到桌面 / 主屏幕",
      installChrome: "在 Chrome、Edge 或安卓浏览器中点上方的「安装」按钮，或在浏览器菜单里选「安装应用 / 添加到主屏幕」。安装后可以离线使用。",
      installIOS: "在 iPhone / iPad 的 Safari 中点底部的「分享」按钮，再选「添加到主屏幕」。安装后可以离线使用。",
      installDone: "已经安装好了，可以离线使用。",
      privacyTitle: "隐私",
      privacyLong: "你写的心愿和录下的视频只在这台设备上，不会上传到任何地方。只会记下你放飞过几盏灯。",
      creditsTitle: "音效",
      creditsReal: "烟花声：“Fireworks, Close, A (H1).wav”，作者 InspectorJ（www.jshaw.co.uk），来自 Freesound（freesound.org/s/410347），CC BY 4.0 许可。火柴与火焰声与「烧纸条」相同（Freesound CC0）。",
      creditsSynth: "烟花声由程序实时合成。火柴与火焰声与「烧纸条」相同（Freesound CC0）。",
      farland: "更多免费小游戏 · Tessecos Studio →",
      offline: "已可离线使用"
    },
    en: {
      title: "Sky Lanterns", install: "Install", rec: "REC",
      soundOn: "Sound: on", soundOff: "Sound: off",
      rice: "Rice", red: "Red", gold: "Gold",
      boxLabel: "SAFETY MATCHES",
      hintDraw: "Write a wish or draw something on the lantern",
      hintEmpty: "Write something on the lantern first",
      hintReady: "Done? Hold the match and swipe it fast across the striker on top of the box",
      hintStrike: "Faster! Strike it hard across the dark strip",
      hintLit: "It's lit! Bring the flame to the fuel cell under the lantern",
      hintHold: "Hold the flame there for a moment…",
      hintOut: "The match went out. Take another",
      hintWarm: "The lantern is filling with hot air…",
      hintFly: "There it goes, carrying your wish",
      again: "Release another", download: "Download the video", share: "Save / share the video",
      shareVideo: "Share video", shareLink: "Share link", copyLink: "Copy link", copied: "Link copied", copyFail: "Couldn’t copy the link",
      shareFail: "Sharing didn’t work. Download the video instead.",
      appHint: "Douyin, TikTok, Xiaohongshu, Instagram, WeChat: download the video, then post it in the app.",
      shareText: "I sent a wish up into the night sky on a paper lantern. Release one too:",
      making: "Making your video…", noRec: "This browser can't record video. Try a recent Chrome or Safari.",
      recFail: "The video couldn't be recorded.",
      videoInfo: function (sec, mb, fmt) { return "Video " + sec + " s · " + mb + " MB · " + fmt; },
      count: function (n) { return n === 1 ? "You have released 1 lantern" : "You have released " + n + " lanterns"; },
      sub: function (n) { return "Lantern number " + n + " from you"; },
      lines: ["Your wish is in the sky now", "May what you wish for find you", "The lights will remember it for you",
        "Your wish is on its way", "One of these lights is yours", "Safe travels, little light"],
      caption: "May your wish come true",
      about: "Write a wish or draw on a paper sky lantern, strike a match to light its fuel, and watch it rise into a night sky full of lanterns and fireworks. The whole moment is recorded as a video you can download at the end.",
      howTitle: "How to play",
      how1: "Write or draw on the lantern with your finger or mouse. Change the paper, ink and brush at the top.",
      how2: "Hold the match in the box and swipe it fast across the dark striker on top to light it.",
      how3: "Bring the lit match to the fuel cell under the lantern and hold it there for a moment.",
      how4: "Once it rises, the whole sky releases lanterns with fireworks. Then download the video or release another.",
      installTitle: "Install on your device",
      installChrome: "In Chrome, Edge or on Android tap Install at the top, or choose “Install app / Add to Home screen” in the browser menu. Once installed it works offline.",
      installIOS: "On iPhone or iPad, tap Share in Safari, then “Add to Home Screen”. Once installed it works offline.",
      installDone: "Installed. It works offline.",
      privacyTitle: "Privacy",
      privacyLong: "Your wish and the recorded video stay on this device and are never uploaded. Only the number of lanterns you've released is remembered.",
      creditsTitle: "Sounds",
      creditsReal: "Fireworks: “Fireworks, Close, A (H1).wav” by InspectorJ (www.jshaw.co.uk) from Freesound (freesound.org/s/410347), licensed CC BY 4.0. Match and flame sounds as in Burn Notes (Freesound CC0).",
      creditsSynth: "Fireworks are synthesized live. Match and flame sounds as in Burn Notes (Freesound CC0).",
      farland: "More free games · Tessecos Studio →",
      offline: "Ready to work offline"
    }
  };
  var lang = (function () {
    var saved = LS.get("farland-lang", "");
    if (saved === "zh" || saved === "en") return saved;
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    return /^zh\b/i.test(nav) ? "zh" : "en";
  })();
  function t(key) { return TEXT[lang][key]; }

  /* ---------------------------------------------------------------- utils */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function smooth(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  /* ----------------------------------------------------------------- sound
     Everything plays through Web Audio so that one mix feeds both the speakers and the video recorder.
     Match/flame/fire/pen recordings are the Burn Notes ones; the fireworks track is analysed for onsets. */
  var FIREWORKS_URL = "./assets/sfx/fireworks.mp3";
  // Onsets (seconds, relative loudness) measured from the InspectorJ recording; used if live analysis fails.
  var FALLBACK_ONSETS = [[1.18,.55],[2.64,.54],[2.9,.53],[4.72,.68],[6.66,.5],[7.9,.55],[8.5,.5],[9.14,.58],[10.42,.92],
    [11.28,.6],[11.98,.38],[13.62,.58],[13.98,.38],[15.72,.48],[16.16,.51],[17.84,.61],[18.86,.29],[19.42,.51],[19.7,.62],
    [21.76,1],[23,.63],[23.66,.52],[25.76,.64],[26.04,.63],[26.32,.58],[27.1,.55],[27.58,.84],[27.94,.62],[28.78,.41],
    [29.04,.64],[29.6,.71],[30.02,.53],[30.54,.43],[30.92,.62],[31.52,.45],[31.86,.56],[32.16,.42],[32.68,.53],[32.94,.53],
    [33.54,.73],[34.12,.62],[34.6,.58],[34.86,.55],[35.42,.46],[36.3,.55],[36.66,.41],[37,.87],[37.26,.92],[37.54,.53],
    [37.84,.57],[38.5,.43],[39,.59],[39.5,.44],[40.54,.54],[40.86,.58],[41.18,.53],[42.14,.4],[43.7,.46]];
  var SFX = {
    pick: "./assets/sfx/match-pick.mp3", scrape: "./assets/sfx/match-scrape.mp3", flare: "./assets/sfx/match-flare.mp3",
    matchFlame: "./assets/sfx/match-loop.mp3", catch: "./assets/sfx/paper-catch.mp3", fire: "./assets/sfx/fire-loop.mp3",
    pen: "./assets/sfx/pen-write.mp3", fireworks: FIREWORKS_URL
  };

  var Snd = {
    ctx: null, mix: null, speakers: null, recDest: null, recGain: null,
    raw: {}, buf: {}, white: null, brown: null,
    on: LS.get("sky-lantern-sound", "on") !== "off",
    loops: {}, lastScrape: 0, penTimer: 0,
    onsets: null, realFireworks: false,
    preload: function () {
      var self = this;
      Object.keys(SFX).forEach(function (k) {
        fetch(SFX[k]).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (ab) {
          if (!ab || ab.byteLength < 1000) return;
          self.raw[k] = ab;
          if (self.ctx) self.decode(k);
        }).catch(function () {});
      });
    },
    decode: function (k) {
      var self = this;
      if (!this.ctx || this.buf[k] || !this.raw[k] || this.raw[k].busy) return;
      this.raw[k].busy = true;
      var copy = this.raw[k].slice(0);
      var done = function (b) {
        self.buf[k] = b;
        if (k === "fireworks") { self.realFireworks = true; self.onsets = analyseOnsets(b) || null; updateCredits(); }
      };
      try {
        var p = this.ctx.decodeAudioData(copy, done, function () {});
        if (p && p.then) p.then(done, function () {});
      } catch (e) {}
    },
    ensure: function () {
      if (!this.ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { this.ctx = new AC(); } catch (e) { return null; }
        try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
        var c = this.ctx;
        this.mix = c.createGain(); this.mix.gain.value = 1;
        this.speakers = c.createGain(); this.speakers.gain.value = this.on ? 1 : 0;
        this.mix.connect(this.speakers); this.speakers.connect(c.destination);
        if (c.createMediaStreamDestination) {
          try {
            this.recDest = c.createMediaStreamDestination();
            this.recGain = c.createGain(); this.recGain.gain.value = 1;
            this.mix.connect(this.recGain); this.recGain.connect(this.recDest);
          } catch (e) { this.recDest = null; }
        }
        var len = c.sampleRate * 2;
        this.white = c.createBuffer(1, len, c.sampleRate);
        this.brown = c.createBuffer(1, len, c.sampleRate);
        var w = this.white.getChannelData(0), b = this.brown.getChannelData(0), last = 0;
        for (var i = 0; i < len; i++) { var r = Math.random() * 2 - 1; w[i] = r; last = (last + 0.02 * r) / 1.02; b[i] = last * 3.5; }
        // A silent blip wakes the iOS audio session inside the gesture.
        try { var s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, c.sampleRate); s.connect(c.destination); s.start(0); } catch (e) {}
        for (var k in this.raw) this.decode(k);
      }
      if (this.ctx.state !== "running") { try { this.ctx.resume(); } catch (e) {} }
      return this.ctx;
    },
    running: function () { return !!(this.ctx && this.ctx.state === "running"); },
    now: function () { return this.ctx ? this.ctx.currentTime : 0; },
    one: function (k, vol, rate, dur, when) {
      if (!this.running() || !this.buf[k]) return null;
      var c = this.ctx, s = c.createBufferSource(), g = c.createGain();
      s.buffer = this.buf[k]; s.playbackRate.value = rate || 1; g.gain.value = vol;
      s.connect(g); g.connect(this.mix);
      var at = when || c.currentTime;
      if (dur) s.start(at, 0, dur); else s.start(at);
      return { s: s, g: g };
    },
    loop: function (name, k, vol, fade) {
      if (!this.running() || !this.buf[k] || this.loops[name]) return;
      var c = this.ctx, s = c.createBufferSource(), g = c.createGain(), b = this.buf[k];
      s.buffer = b; s.loop = true; s.loopStart = Math.min(0.06, b.duration / 4); s.loopEnd = Math.max(b.duration - 0.06, s.loopStart + 0.1);
      g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.setTargetAtTime(vol, c.currentTime, fade || 0.15);
      s.connect(g); g.connect(this.mix);
      s.start(0, Math.random() * Math.max(0.1, b.duration - 1));
      this.loops[name] = { s: s, g: g };
    },
    level: function (name, vol, tc) {
      var l = this.loops[name]; if (!l) return;
      l.g.gain.setTargetAtTime(vol, this.ctx.currentTime, tc || 0.1);
    },
    stop: function (name, tc) {
      var l = this.loops[name]; if (!l) return;
      delete this.loops[name];
      var c = this.ctx;
      l.g.gain.cancelScheduledValues(c.currentTime);
      l.g.gain.setTargetAtTime(0.0001, c.currentTime, tc || 0.1);
      setTimeout(function () { try { l.s.stop(); } catch (e) {} }, (tc || 0.1) * 6000);
    },
    pick: function () { this.one("pick", 0.34, rnd(0.94, 1.06)); },
    scrape: function (x) {
      var n = performance.now(); if (n - this.lastScrape < 130) return; this.lastScrape = n;
      this.one("scrape", 0.2 + x * 0.18, 0.92 + x * 0.22, 0.22);
    },
    flare: function () { this.one("flare", 0.4, rnd(0.98, 1.03)); this.loop("match", "matchFlame", 0.3, 0.18); },
    matchOut: function () { this.stop("match", 0.08); },
    pen: function (x) {
      if (!this.running() || !this.buf.pen) return;
      this.loop("pen", "pen", 0.0001, 0.02);
      this.level("pen", 0.08 + clamp(x, 0, 1) * 0.2, 0.03);
      if (this.loops.pen) this.loops.pen.s.playbackRate.setTargetAtTime(0.9 + clamp(x, 0, 1) * 0.28, this.ctx.currentTime, 0.05);
      var self = this; clearTimeout(this.penTimer);
      this.penTimer = setTimeout(function () { self.level("pen", 0.0001, 0.045); }, 110);
    },
    ignite: function () {
      this.one("catch", 0.42, 1);
      this.stop("match", 0.1);
      this.loop("fire", "fire", 0.26, 0.3);
    },
    // Fireworks track (or its synthesized stand-in, scheduled per burst in Show).
    startTrack: function (offset) {
      if (!this.running() || !this.buf.fireworks) return null;
      var c = this.ctx, s = c.createBufferSource(), g = c.createGain();
      s.buffer = this.buf.fireworks; g.gain.value = 0.95;
      s.connect(g); g.connect(this.mix);
      var at = c.currentTime + 0.05;
      s.start(at, offset);
      this.loops.track = { s: s, g: g };
      return at;
    },
    // A synthesized firework: a deep boom with a crackling tail.
    boom: function (when, strength) {
      if (!this.running()) return;
      var c = this.ctx, st = 0.35 + strength * 0.65;
      var o = c.createOscillator(), og = c.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(90, when); o.frequency.exponentialRampToValueAtTime(34, when + 0.6);
      og.gain.setValueAtTime(0.0001, when); og.gain.linearRampToValueAtTime(0.9 * st, when + 0.01);
      og.gain.exponentialRampToValueAtTime(0.0005, when + 0.9);
      o.connect(og); og.connect(this.mix); o.start(when); o.stop(when + 1);
      var n = c.createBufferSource(), lp = c.createBiquadFilter(), ng = c.createGain();
      n.buffer = this.brown; lp.type = "lowpass"; lp.frequency.setValueAtTime(1800, when); lp.frequency.exponentialRampToValueAtTime(220, when + 1.2);
      ng.gain.setValueAtTime(0.0001, when); ng.gain.linearRampToValueAtTime(1.1 * st, when + 0.008);
      ng.gain.exponentialRampToValueAtTime(0.0005, when + 1.6);
      n.connect(lp); lp.connect(ng); ng.connect(this.mix); n.start(when, Math.random()); n.stop(when + 1.7);
      var k = Math.round(6 + strength * 14);
      for (var i = 0; i < k; i++) {
        var at = when + 0.35 + Math.random() * (0.9 + strength), s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
        s.buffer = this.white; bp.type = "bandpass"; bp.frequency.value = rnd(1800, 6000); bp.Q.value = 1.2;
        var pk = rnd(0.05, 0.22) * st;
        g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(pk, at + 0.002); g.gain.exponentialRampToValueAtTime(0.0003, at + rnd(0.02, 0.07));
        s.connect(bp); bp.connect(g); g.connect(this.mix); s.start(at, Math.random() * 1.5); s.stop(at + 0.1);
      }
    },
    endShow: function (tc) { this.stop("track", tc || 1.2); this.stop("fire", tc || 1.2); },
    toggle: function () {
      this.on = !this.on;
      LS.set("sky-lantern-sound", this.on ? "on" : "off");
      if (this.speakers) this.speakers.gain.setTargetAtTime(this.on ? 1 : 0, this.ctx.currentTime, 0.05);
      if (this.on) this.ensure();
    }
  };

  // Finds the bursts in a fireworks recording: 20 ms RMS envelope, a jump of more than 2.2x over the
  // previous 60 ms and above a quarter of the loudest frame, at least 250 ms apart.
  function analyseOnsets(b) {
    try {
      var sr = b.sampleRate, hop = Math.round(sr * 0.02), n = Math.floor(b.length / hop), env = new Float32Array(n);
      var chans = [];
      for (var c = 0; c < b.numberOfChannels; c++) chans.push(b.getChannelData(c));
      for (var i = 0; i < n; i++) {
        var s = 0, o = i * hop;
        for (var j = 0; j < hop; j++) { var v = 0; for (c = 0; c < chans.length; c++) v += chans[c][o + j]; v /= chans.length; s += v * v; }
        env[i] = Math.sqrt(s / hop);
      }
      var mx = 0; for (i = 0; i < n; i++) if (env[i] > mx) mx = env[i];
      if (!mx) return null;
      var out = [], lastT = -1;
      for (i = 3; i < n; i++) {
        var prev = (env[i - 1] + env[i - 2] + env[i - 3]) / 3, tt = i * 0.02;
        if (env[i] > mx * 0.25 && env[i] > prev * 2.2 && tt - lastT > 0.25) {
          var pk = env[i]; for (var k = i; k < i + 10 && k < n; k++) pk = Math.max(pk, env[k]);
          out.push([tt, pk / mx]); lastT = tt;
        }
      }
      return out.length >= 8 ? out : null;
    } catch (e) { return null; }
  }

  /* ------------------------------------------------------------- recorder */
  var Rec = {
    mr: null, chunks: [], mime: "", ext: "webm", blob: null, url: "", startedAt: 0, duration: 0, state: "idle",
    supported: function () {
      return !!(window.MediaRecorder && cv.captureStream);
    },
    pickMime: function () {
      // H.264/AAC MP4 plays everywhere (iPhone Photos included), so it comes first. Plain "video/mp4" is only
      // trusted on Safari, where it means H.264; Chrome without an H.264 encoder would put VP9 in it, so there WebM is used.
      var isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
      var list = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.4D401F,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
        "video/mp4;codecs=avc1,mp4a", "video/mp4;codecs=avc1"];
      if (isSafari) list.push("video/mp4");
      list.push("video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4");
      for (var i = 0; i < list.length; i++) {
        try { if (MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) {}
      }
      return "";
    },
    start: function () {
      if (this.state === "rec" || !this.supported()) return;
      this.reset();
      try {
        var stream = cv.captureStream(30);
        if (Snd.recDest) Snd.recDest.stream.getAudioTracks().forEach(function (tr) { stream.addTrack(tr); });
        if (Snd.recGain) { Snd.recGain.gain.cancelScheduledValues(Snd.now()); Snd.recGain.gain.setValueAtTime(1, Snd.now()); }
        this.mime = this.pickMime();
        var opts = { videoBitsPerSecond: 4000000, audioBitsPerSecond: 128000 };
        if (this.mime) opts.mimeType = this.mime;
        var mr = new MediaRecorder(stream, opts), self = this;
        this.mime = mr.mimeType || this.mime || "video/webm";
        this.ext = /mp4/.test(this.mime) ? "mp4" : "webm";
        this.chunks = [];
        mr.ondataavailable = function (e) { if (e.data && e.data.size) self.chunks.push(e.data); };
        mr.onstop = function () {
          self.duration = (performance.now() - self.startedAt) / 1000;
          self.blob = self.chunks.length ? new Blob(self.chunks, { type: self.mime.split(";")[0] }) : null;
          self.url = self.blob ? URL.createObjectURL(self.blob) : "";
          self.state = self.blob ? "done" : "failed";
          stream.getVideoTracks().forEach(function (tr) { tr.stop(); });
          updateResult();
        };
        mr.start(1000);
        this.mr = mr; this.state = "rec"; this.startedAt = performance.now();
        $("recDot").hidden = false;
      } catch (e) { this.state = "failed"; this.mr = null; }
    },
    stop: function () {
      $("recDot").hidden = true;
      if (this.state !== "rec" || !this.mr) return;
      this.state = "stopping";
      try { this.mr.stop(); } catch (e) { this.state = "failed"; updateResult(); }
    },
    reset: function () {
      if (this.state === "rec") { try { this.mr.onstop = null; this.mr.stop(); } catch (e) {} }
      if (this.url) URL.revokeObjectURL(this.url);
      this.mr = null; this.chunks = []; this.blob = null; this.url = ""; this.state = "idle";
      $("recDot").hidden = true;
    }
  };

  /* --------------------------------------------------------------- canvas */
  var cv = $("scene"), ctx = cv.getContext("2d");
  var dpr = 1, vw = 0, vh = 0;
  var skyCv = document.createElement("canvas"), hillCv = document.createElement("canvas");
  var stars = [];

  function sprite(stops, size) {
    var c = document.createElement("canvas"); c.width = c.height = size;
    var g = c.getContext("2d"), grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    g.fillStyle = grad; g.fillRect(0, 0, size, size);
    return c;
  }
  var SPR = {
    core: sprite([[0, "rgba(255,250,220,1)"], [0.3, "rgba(255,220,120,0.8)"], [1, "rgba(255,160,40,0)"]], 64),
    orange: sprite([[0, "rgba(255,190,80,0.95)"], [0.4, "rgba(255,120,30,0.55)"], [1, "rgba(220,60,10,0)"]], 64),
    smoke: sprite([[0, "rgba(70,62,56,0.5)"], [0.5, "rgba(55,50,46,0.22)"], [1, "rgba(40,36,34,0)"]], 64),
    ember: sprite([[0, "rgba(255,240,200,1)"], [0.35, "rgba(255,160,60,0.9)"], [1, "rgba(255,90,20,0)"]], 16),
    glow: sprite([[0, "rgba(255,170,70,0.55)"], [0.4, "rgba(255,120,40,0.18)"], [1, "rgba(255,90,20,0)"]], 128),
    halo: sprite([[0, "rgba(255,190,100,0.5)"], [0.35, "rgba(255,140,50,0.2)"], [1, "rgba(255,100,30,0)"]], 128)
  };
  // Coloured glow dots for firework sparks, one per hue.
  var HUES = [0, 18, 38, 52, 120, 165, 195, 220, 275, 310, 340];
  var SPARK = {};
  HUES.forEach(function (h) {
    SPARK[h] = sprite([[0, "rgba(255,255,255,1)"], [0.25, "hsla(" + h + ",100%,70%,0.9)"], [1, "hsla(" + h + ",100%,55%,0)"]], 32);
  });
  var FLASH = {};
  HUES.forEach(function (h) { FLASH[h] = sprite([[0, "hsla(" + h + ",100%,75%,0.55)"], [0.4, "hsla(" + h + ",100%,60%,0.18)"], [1, "hsla(" + h + ",100%,50%,0)"]], 64); });
  FLASH.gold = sprite([[0, "rgba(255,210,130,0.55)"], [0.4, "rgba(255,170,70,0.18)"], [1, "rgba(255,140,40,0)"]], 64);
  SPARK.gold = sprite([[0, "rgba(255,250,225,1)"], [0.3, "rgba(255,200,90,0.85)"], [1, "rgba(255,140,30,0)"]], 32);

  // Background lantern sprites (glowing paper lanterns seen from afar), in three warm tints.
  function lanternSprite(body, edge) {
    var W = 64, H = 84, c = document.createElement("canvas"); c.width = W * 2; c.height = H * 2;
    var g = c.getContext("2d");
    g.drawImage(SPR.halo, -W * 0.3, -H * 0.15, W * 2.6, H * 2.2);
    g.translate(W, H * 0.55);
    var w = W * 0.42, h = H * 0.62;
    g.beginPath();
    g.moveTo(-w, -h * 0.5);
    g.quadraticCurveTo(0, -h * 0.62, w, -h * 0.5);
    g.bezierCurveTo(w * 1.05, -h * 0.1, w * 0.92, h * 0.3, w * 0.8, h * 0.5);
    g.quadraticCurveTo(0, h * 0.56, -w * 0.8, h * 0.5);
    g.bezierCurveTo(-w * 0.92, h * 0.3, -w * 1.05, -h * 0.1, -w, -h * 0.5);
    g.closePath();
    var gr = g.createRadialGradient(0, h * 0.45, 2, 0, h * 0.1, h * 0.95);
    gr.addColorStop(0, "#fffbe6"); gr.addColorStop(0.35, body); gr.addColorStop(1, edge);
    g.fillStyle = gr; g.fill();
    g.fillStyle = "rgba(255,255,230,0.95)";
    g.beginPath(); g.ellipse(0, h * 0.5, w * 0.32, h * 0.06, 0, 0, Math.PI * 2); g.fill();
    return { c: c, W: W * 2, H: H * 2, ax: W, ay: H * 0.55 };
  }
  var LSPR = [lanternSprite("#ffc860", "#e0521c"), lanternSprite("#ffd98a", "#f08a2a"), lanternSprite("#ffb070", "#c8341e")];

  function sizeCanvas() {
    vw = window.innerWidth; vh = window.innerHeight;
    // Cap the pixel count: keeps drawing smooth and the recorded video a sensible size.
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2400000 / Math.max(1, vw * vh)));
    var W = Math.round(vw * dpr), H = Math.round(vh * dpr);
    W -= W % 2; H -= H % 2; // video encoders want even sizes
    if (Rec.state !== "rec") { cv.width = W; cv.height = H; }
    dpr = cv.width / vw;
    buildSky(); buildHills(); layout();
  }

  function buildSky() {
    skyCv.width = cv.width; skyCv.height = cv.height;
    var g = skyCv.getContext("2d");
    var gr = g.createLinearGradient(0, 0, 0, skyCv.height);
    gr.addColorStop(0, "#04051a"); gr.addColorStop(0.45, "#0d1238"); gr.addColorStop(0.78, "#2a1d4a"); gr.addColorStop(1, "#4a2a3e");
    g.fillStyle = gr; g.fillRect(0, 0, skyCv.width, skyCv.height);
    // Milky haze and a moon.
    g.save(); g.scale(dpr, dpr);
    var mx = vw * 0.8, my = vh * 0.12, mr = Math.min(vw, vh) * 0.045;
    g.drawImage(sprite([[0, "rgba(200,210,255,0.35)"], [0.4, "rgba(150,160,230,0.08)"], [1, "rgba(120,130,220,0)"]], 128), mx - mr * 7, my - mr * 7, mr * 14, mr * 14);
    g.fillStyle = "#f4f0dc"; g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(10,14,50,0.92)"; g.beginPath(); g.arc(mx + mr * 0.42, my - mr * 0.18, mr * 0.92, 0, Math.PI * 2); g.fill();
    var n = Math.round(vw * vh / 2600);
    for (var i = 0; i < n; i++) {
      var y = Math.pow(Math.random(), 1.4) * vh * 0.8;
      g.globalAlpha = rnd(0.15, 0.7) * (1 - y / (vh * 0.9));
      g.fillStyle = "#fff";
      var s = Math.random() < 0.92 ? 0.8 : 1.4;
      g.fillRect(Math.random() * vw, y, s, s);
    }
    g.restore();
    stars = [];
    for (i = 0; i < 40; i++) stars.push({ x: Math.random() * vw, y: Math.pow(Math.random(), 1.3) * vh * 0.65, p: rnd(0, 6), s: rnd(0.6, 1.4), r: rnd(1, 3) });
  }

  var hillTop = 0;
  function buildHills() {
    hillCv.width = cv.width; hillCv.height = cv.height;
    var g = hillCv.getContext("2d");
    g.save(); g.scale(dpr, dpr);
    hillTop = vh * 0.8;
    function ridge(base, amp, freq, color, seed) {
      g.fillStyle = color; g.beginPath(); g.moveTo(0, vh);
      for (var x = 0; x <= vw + 10; x += 8) {
        var y = base - amp * (0.55 * Math.sin(x * freq + seed) + 0.3 * Math.sin(x * freq * 2.3 + seed * 2) + 0.15 * Math.sin(x * freq * 5.1 + seed));
        g.lineTo(x, y);
      }
      g.lineTo(vw, vh); g.closePath(); g.fill();
    }
    ridge(vh * 0.83, vh * 0.05, 0.006, "#120f2a", 1.3);
    ridge(vh * 0.88, vh * 0.04, 0.009, "#0b0a1d", 4.1);
    // Tiny warm windows of a far village.
    for (var i = 0; i < Math.round(vw / 40); i++) {
      g.fillStyle = "rgba(255,190,110," + rnd(0.25, 0.7) + ")";
      g.fillRect(Math.random() * vw, vh * rnd(0.89, 0.97), 1.6, 1.6);
    }
    g.restore();
  }

  /* ---------------------------------------------------------- the lantern
     Local coordinates: x from -250 to 250, y from 0 (top) to 650 (bottom ring). */
  var LW = 500, LH = 650, RES = 2;
  var lanternPath = (function () {
    var p = new Path2D();
    p.moveTo(-246, 70);
    p.bezierCurveTo(-246, -8, 246, -8, 246, 70);
    p.bezierCurveTo(254, 280, 222, 480, 188, 640);
    p.quadraticCurveTo(0, 656, -188, 640);
    p.bezierCurveTo(-222, 480, -254, 280, -246, 70);
    p.closePath();
    return p;
  })();
  var FUEL = { x: 0, y: 648 };

  var PAPERS = {
    rice: { base: "#f3e6c8", fiber: "rgba(150,120,80,0.10)", lit: ["rgba(255,236,170,0.95)", "rgba(255,170,70,0.75)", "rgba(230,110,40,0.55)"], swatch: "#f3e6c8" },
    red: { base: "#c7352a", fiber: "rgba(80,10,10,0.14)", lit: ["rgba(255,210,120,0.95)", "rgba(255,110,50,0.7)", "rgba(200,40,20,0.4)"], swatch: "#c7352a" },
    gold: { base: "#e9b24c", fiber: "rgba(120,70,10,0.12)", lit: ["rgba(255,246,190,0.95)", "rgba(255,190,80,0.75)", "rgba(230,120,30,0.5)"], swatch: "#e9b24c" }
  };
  var INKS = ["#1b130d", "#b3261e", "#c48a1c", "#1f3c78"];
  var SIZES = [5, 9, 15];
  var paperKind = PAPERS[LS.get("sky-lantern-paper", "rice")] ? LS.get("sky-lantern-paper", "rice") : "rice";
  var inkIdx = clamp(parseInt(LS.get("sky-lantern-ink", "0"), 10) || 0, 0, INKS.length - 1);
  var sizeIdx = clamp(parseInt(LS.get("sky-lantern-size", "1"), 10) || 1, 0, SIZES.length - 1);

  var inkCv = document.createElement("canvas"); inkCv.width = LW * RES; inkCv.height = LH * RES;
  var inkG = inkCv.getContext("2d");
  var compCv = document.createElement("canvas"); compCv.width = LW * RES; compCv.height = (LH + 20) * RES;
  var compG = compCv.getContext("2d");
  var texCv = document.createElement("canvas"); texCv.width = LW; texCv.height = LH;
  var strokes = [], curStroke = null, compDirty = true, compLit = -1;

  function makeTexture() {
    var g = texCv.getContext("2d"), P = PAPERS[paperKind];
    g.clearRect(0, 0, LW, LH);
    g.strokeStyle = P.fiber; g.lineCap = "round";
    for (var i = 0; i < 900; i++) {
      var x = Math.random() * LW, y = Math.random() * LH, a = rnd(0, 6.28), l = rnd(4, 26);
      g.lineWidth = rnd(0.4, 1.4);
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    for (i = 0; i < 60; i++) {
      g.fillStyle = P.fiber; g.globalAlpha = 0.5;
      g.beginPath(); g.arc(Math.random() * LW, Math.random() * LH, rnd(6, 30), 0, 6.28); g.fill();
    }
    g.globalAlpha = 1;
    compDirty = true;
  }

  function buildComp(lit) {
    var g = compG, P = PAPERS[paperKind];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, compCv.width, compCv.height);
    g.setTransform(RES, 0, 0, RES, LW * RES / 2, 0);
    g.save();
    g.clip(lanternPath);
    g.fillStyle = P.base; g.fillRect(-LW / 2, -30, LW, LH + 40);
    g.drawImage(texCv, -LW / 2, 0);
    if (lit > 0) {
      g.globalCompositeOperation = "screen";
      var gr = g.createRadialGradient(FUEL.x, FUEL.y - 30, 10, 0, LH * 0.55, LH * 0.75);
      gr.addColorStop(0, P.lit[0]); gr.addColorStop(0.45, P.lit[1]); gr.addColorStop(1, P.lit[2]);
      g.globalAlpha = lit; g.fillStyle = gr; g.fillRect(-LW / 2, -30, LW, LH + 40);
      g.globalAlpha = 1;
    }
    // The wish: plain ink on unlit paper, a darker silhouette once the lantern glows.
    g.globalCompositeOperation = lit > 0.05 ? "multiply" : "source-over";
    g.globalAlpha = lit > 0.05 ? 0.75 + 0.25 * lit : 1;
    g.drawImage(inkCv, -LW / 2, 0, LW, LH);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    // Bamboo ribs and seams.
    g.strokeStyle = lit > 0.05 ? "rgba(90,30,10," + (0.18 + 0.2 * lit) + ")" : "rgba(90,60,30,0.16)";
    g.lineWidth = 3;
    [-0.62, -0.22, 0.22, 0.62].forEach(function (k) {
      g.beginPath(); g.moveTo(k * 150, 8 + 40 * k * k); g.bezierCurveTo(k * 250, 90, k * 240, 420, k * 188, 646); g.stroke();
    });
    // Rounded body shading: darker towards the sides.
    var sh = g.createLinearGradient(-260, 0, 260, 0);
    sh.addColorStop(0, "rgba(0,0,0,0.28)"); sh.addColorStop(0.22, "rgba(0,0,0,0.04)"); sh.addColorStop(0.5, "rgba(255,255,255,0.05)");
    sh.addColorStop(0.78, "rgba(0,0,0,0.04)"); sh.addColorStop(1, "rgba(0,0,0,0.3)");
    g.globalCompositeOperation = lit > 0.05 ? "multiply" : "source-over";
    g.fillStyle = sh; g.fillRect(-LW / 2, -30, LW, LH + 40);
    g.globalCompositeOperation = "source-over";
    var top = g.createLinearGradient(0, -20, 0, 120);
    top.addColorStop(0, "rgba(0,0,0," + (0.22 - 0.15 * lit) + ")"); top.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = top; g.fillRect(-LW / 2, -30, LW, 160);
    g.restore();
    g.strokeStyle = lit > 0.05 ? "rgba(255,200,120,0.35)" : "rgba(70,45,25,0.35)"; g.lineWidth = 2;
    g.stroke(lanternPath);
    compDirty = false; compLit = lit;
  }

  function redrawInk() {
    inkG.setTransform(1, 0, 0, 1, 0, 0);
    inkG.clearRect(0, 0, inkCv.width, inkCv.height);
    for (var i = 0; i < strokes.length; i++) drawStroke(strokes[i], 1);
    compDirty = true;
  }
  // Brush: quadratic curves through midpoints, width thinning with speed like a soft brush.
  function strokeWidth(st, i) { var p = st.pts[i]; return st.size * p[2]; }
  function drawStroke(st, from) {
    var g = inkG, pts = st.pts;
    g.setTransform(RES, 0, 0, RES, LW * RES / 2, 0);
    g.save(); g.clip(lanternPath);
    g.strokeStyle = st.color; g.fillStyle = st.color; g.lineCap = "round"; g.lineJoin = "round";
    if (pts.length === 1) {
      g.beginPath(); g.arc(pts[0][0], pts[0][1], st.size * 0.55, 0, 6.29); g.fill();
    }
    for (var i = Math.max(1, from); i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], c0 = i > 1 ? pts[i - 2] : a;
      var m1x = (c0[0] + a[0]) / 2, m1y = (c0[1] + a[1]) / 2, m2x = (a[0] + b[0]) / 2, m2y = (a[1] + b[1]) / 2;
      g.lineWidth = (strokeWidth(st, i - 1) + strokeWidth(st, i)) / 2;
      g.beginPath(); g.moveTo(i > 1 ? m1x : a[0], i > 1 ? m1y : a[1]); g.quadraticCurveTo(a[0], a[1], m2x, m2y); g.stroke();
    }
    g.restore();
  }

  // The lantern's state.
  var lan = null;
  var home = { x: 0, y: 0, s: 1 };
  function newLantern() {
    lan = { state: "write", x: home.x, y: home.y, s: home.s, rot: 0, lit: 0, t: 0, ft: 0, alpha: 0, enter: 0, wind: Math.random() < 0.5 ? -1 : 1, flick: 0 };
    strokes = []; curStroke = null; redrawInk();
  }

  function lanternToLocal(px, py) {
    var c = Math.cos(-lan.rot), s = Math.sin(-lan.rot), dx = px - lan.x, dy = py - lan.y;
    return { x: (dx * c - dy * s) / lan.s, y: (dx * s + dy * c) / lan.s };
  }
  function localToScreen(lx, ly) {
    var c = Math.cos(lan.rot), s = Math.sin(lan.rot);
    return { x: lan.x + (lx * c - ly * s) * lan.s, y: lan.y + (lx * s + ly * c) * lan.s };
  }

  function drawFuelFlame(g, x, y, size, T) {
    var fl = 1 + 0.1 * Math.sin(T * 21) + 0.07 * Math.sin(T * 33 + 1.1);
    var h = 46 * size * fl, w = 13 * size;
    g.save(); g.translate(x, y); g.globalCompositeOperation = "lighter";
    var tip = Math.sin(T * 9) * 2 * size;
    [[1, ["rgba(90,120,255,0.5)", "rgba(255,170,60,0.85)", "rgba(255,90,20,0)"]], [0.6, ["rgba(140,170,255,0.6)", "rgba(255,245,200,0.95)", "rgba(255,190,90,0)"]]].forEach(function (L) {
      var sc = L[0], hh = h * sc, ww = w * sc, gr = g.createLinearGradient(0, 4, 0, -hh);
      gr.addColorStop(0, L[1][0]); gr.addColorStop(0.25, L[1][1]); gr.addColorStop(1, L[1][2]);
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 4 * sc);
      g.bezierCurveTo(ww * 1.2, 2 * sc, ww, -hh * 0.45, tip * sc, -hh);
      g.bezierCurveTo(-ww, -hh * 0.45, -ww * 1.2, 2 * sc, 0, 4 * sc); g.fill();
    });
    g.restore();
  }

  function drawLantern(T) {
    var L = lan; if (!L || L.state === "gone") return;
    var a = L.alpha;
    if (a <= 0.003) return;
    var screenH = LH * L.s;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Far away it is just another glowing dot in the sky.
    if (screenH < 38) {
      var sp = LSPR[0], hh = screenH * 1.35, sc = hh / (sp.H * 0.62 * 0.62);
      var ff = 0.85 + 0.15 * Math.sin(T * 7 + 1);
      ctx.globalAlpha = a * ff;
      ctx.drawImage(sp.c, L.x - sp.ax * sc, L.y + screenH * 0.5 - sp.ay * sc, sp.W * sc, sp.H * sc);
      ctx.globalAlpha = 1;
      return;
    }
    if (compDirty || Math.abs(compLit - L.lit) > 0.008) buildComp(L.lit);
    var ffl = L.lit * (0.88 + 0.08 * Math.sin(T * 11) + 0.05 * Math.sin(T * 23 + 2));
    if (L.lit > 0) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = a * ffl * 0.9;
      var hs = screenH * 2.3, c = localToScreen(0, LH * 0.6);
      ctx.drawImage(SPR.halo, c.x - hs / 2, c.y - hs / 2, hs, hs);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(L.x, L.y); ctx.rotate(L.rot); ctx.scale(L.s, L.s);
    if (L.lit <= 0) { ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 30 * L.s * dpr; ctx.shadowOffsetY = 18 * L.s * dpr; }
    ctx.drawImage(compCv, -LW / 2, 0, LW, LH + 20);
    ctx.shadowColor = "transparent";
    // Light flickering through the paper.
    if (L.lit > 0) {
      ctx.save(); ctx.clip(lanternPath);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = a * (ffl - L.lit * 0.85) * 1.6 + 0.0;
      var gr = ctx.createRadialGradient(0, FUEL.y - 40, 10, 0, FUEL.y - 120, 360);
      gr.addColorStop(0, "rgba(255,200,110,0.5)"); gr.addColorStop(1, "rgba(255,120,40,0)");
      ctx.fillStyle = gr; ctx.fillRect(-LW / 2, 0, LW, LH);
      ctx.restore();
    }
    // Bottom opening, bamboo ring, wires and the fuel cell.
    ctx.globalAlpha = a;
    ctx.fillStyle = L.lit > 0 ? "rgba(255," + Math.round(150 + 70 * ffl) + ",80," + (0.55 + 0.4 * ffl) + ")" : "rgba(40,24,14,0.9)";
    ctx.beginPath(); ctx.ellipse(0, 640, 186, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7a5530"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(0, 640, 188, 15, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,220,170,0.25)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 638, 188, 14, 0, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(60,50,45,0.9)"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-186, 641); ctx.lineTo(-22, FUEL.y); ctx.moveTo(186, 641); ctx.lineTo(22, FUEL.y);
    ctx.moveTo(-60, 627); ctx.lineTo(-14, FUEL.y - 8); ctx.moveTo(60, 655); ctx.lineTo(14, FUEL.y + 8); ctx.stroke();
    var fuelG = ctx.createLinearGradient(0, FUEL.y - 12, 0, FUEL.y + 12);
    fuelG.addColorStop(0, L.lit > 0 ? "#5a2c14" : "#efe2c0"); fuelG.addColorStop(1, L.lit > 0 ? "#2a140a" : "#c9b48a");
    ctx.fillStyle = fuelG;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-24, FUEL.y - 12, 48, 24, 5) : ctx.rect(-24, FUEL.y - 12, 48, 24); ctx.fill();
    ctx.restore();
    if (L.lit > 0) {
      var f = localToScreen(FUEL.x, FUEL.y - 10);
      drawFuelFlame(ctx, f.x, f.y, Math.max(0.35, L.s * 2.1) * Math.min(1, L.lit * 1.4), T);
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = a * 0.7 * ffl;
      var gs = 90 * Math.max(0.4, L.s * 2);
      ctx.drawImage(SPR.glow, f.x - gs, f.y - gs, gs * 2, gs * 2);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    } else if (L.state === "write" && (held && held.lit)) {
      // A soft pulse on the fuel cell to show where to light it.
      var fp = localToScreen(FUEL.x, FUEL.y), pr = 16 + 6 * Math.sin(T * 5);
      ctx.strokeStyle = "rgba(255,200,120," + (0.5 + 0.3 * Math.sin(T * 5)) + ")"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(fp.x, fp.y, pr, 0, Math.PI * 2); ctx.stroke();
    }
  }

  /* ------------------------------------------------------------- layout */
  var box = { x: 0, y: 0, w: 240, h: 76, alpha: 1 };
  function layout() {
    var toolsR = $("tools").getBoundingClientRect(), hintR = $("hint").getBoundingClientRect();
    var top = Math.max(toolsR.bottom, 60) + 14;
    box.w = Math.min(250, vw - 48); box.h = 74;
    box.x = vw / 2 - box.w / 2; box.y = hintR.top - 8 - box.h;
    var bottom = box.y - 26;
    var availH = Math.max(120, bottom - top);
    var s = Math.min(availH / (LH + 30), (vw * 0.84) / LW, 1.05);
    home.s = s; home.x = vw / 2; home.y = top + (availH - (LH + 20) * s) / 2;
    if (lan && lan.state === "write") { lan.x = home.x; lan.y = home.y; lan.s = home.s; }
  }

  /* ------------------------------------------------------- sky lanterns */
  var sky = [];       // background lanterns
  var spawnRate = 0.25, spawnAcc = 0;
  function spawnSky(nearBias) {
    var r = Math.random(), size;
    if (r < 0.62) size = rnd(5, 14);
    else if (r < 0.9) size = rnd(14, 30);
    else size = rnd(30, nearBias ? 80 : 52);
    var spr = pick(LSPR);
    sky.push({
      x: rnd(-0.05, 1.05) * vw, y: hillTop + rnd(0, vh * 0.08) + size, size: size,
      vy: 10 + size * 1.25 * rnd(0.8, 1.2), shrink: rnd(0.012, 0.03), sway: rnd(0, 6.28), swayA: rnd(4, 12) * (size / 30),
      flick: rnd(0, 6.28), spr: spr, wind: rnd(4, 14), age: 0
    });
  }
  function stepSky(dt) {
    spawnAcc += spawnRate * dt * (reduceMotion ? 0.5 : 1);
    while (spawnAcc >= 1) { spawnAcc -= 1; if (sky.length < 420) spawnSky(spawnRate > 3); }
    for (var i = sky.length - 1; i >= 0; i--) {
      var l = sky[i];
      l.age += dt;
      l.y -= l.vy * dt;
      l.size *= 1 - l.shrink * dt;
      l.vy *= 1 - l.shrink * dt * 0.7;
      l.x += (l.wind + Math.sin(l.age * 0.6 + l.sway) * l.swayA) * dt;
      if (l.y < -l.size * 2 || l.size < 1.6 || l.x < -100 || l.x > vw + 100) { sky[i] = sky[sky.length - 1]; sky.pop(); }
    }
  }
  function drawSkyLantern(l, T) {
    var sp = l.spr, sc = l.size / (sp.H * 0.62 * 0.62), ff = 0.8 + 0.2 * Math.sin(T * 6 + l.flick) * Math.sin(T * 2.3 + l.flick * 2);
    var fade = Math.min(1, l.age * 1.5);
    ctx.globalAlpha = ff * fade;
    ctx.drawImage(sp.c, l.x - sp.ax * sc, l.y - sp.ay * sc, sp.W * sc, sp.H * sc);
  }

  /* ------------------------------------------------------------ fireworks */
  var FW = { rockets: [], sparks: [], flashes: [] };
  var show = null;

  function startShow() {
    var offset = Snd.realFireworks ? 9.6 : 9.6;
    var onsets = (Snd.realFireworks && Snd.onsets) ? Snd.onsets : FALLBACK_ONSETS;
    var useAudio = Snd.running();
    var startAt = null;
    if (useAudio && Snd.buf.fireworks) startAt = Snd.startTrack(offset);
    if (startAt == null) startAt = useAudio ? Snd.now() + 0.05 : performance.now() / 1000 + 0.05;
    show = { offset: offset, onsets: onsets, idx: 0, startAt: startAt, audio: useAudio, synth: useAudio && !Snd.buf.fireworks, synthIdx: 0 };
    while (show.idx < onsets.length && onsets[show.idx][0] < offset + 0.05) show.idx++;
    show.synthIdx = show.idx;
  }
  function showClock() {
    if (!show) return 0;
    if (show.audio) return Snd.now() - (Snd.ctx.outputLatency || Snd.ctx.baseLatency || 0);
    return performance.now() / 1000;
  }
  // Burst moment (on the show clock) of onset i.
  function onsetAt(i) { return show.startAt + (show.onsets[i][0] - show.offset); }

  function stepShow() {
    if (!show) return;
    var now = showClock();
    // Synthesized stand-in: schedule booms slightly ahead on the audio clock.
    if (show.synth) {
      while (show.synthIdx < show.onsets.length && onsetAt(show.synthIdx) < Snd.now() + 0.25) {
        var at = onsetAt(show.synthIdx);
        if (at > Snd.now()) Snd.boom(at, show.onsets[show.synthIdx][1]);
        show.synthIdx++;
      }
    }
    // Launch each rocket so that it bursts exactly on its onset.
    while (show.idx < show.onsets.length) {
      var burstAt = onsetAt(show.idx), st = show.onsets[show.idx][1];
      var rise = 0.75 + st * 0.6;
      if (burstAt - rise > now) break;
      launch(burstAt, Math.max(now, burstAt - rise), st);
      show.idx++;
    }
    if (show.idx >= show.onsets.length && !FW.rockets.length && now > onsetAt(show.onsets.length - 1) + 4) show.done = true;
  }

  function launch(burstAt, launchAt, st) {
    var depth = rnd(0.55, 1.05) * (0.75 + st * 0.45);
    var x1 = rnd(0.12, 0.88) * vw, y1 = rnd(0.1, 0.45) * vh;
    var x0 = x1 + rnd(-0.06, 0.06) * vw, y0 = hillTop + 10;
    var kinds = ["peony", "peony", "ring", "willow", "chrys", "double"];
    var kind = st > 0.85 ? pick(["double", "willow", "chrys"]) : pick(kinds);
    FW.rockets.push({ x0: x0, y0: y0, x1: x1, y1: y1, t0: launchAt, t1: burstAt, st: st, depth: depth, kind: kind, lastX: x0, lastY: y0 });
  }

  function explode(r) {
    var n = Math.round((60 + 140 * r.st) * (reduceMotion ? 0.5 : 1) * (isMobile ? 0.8 : 1));
    var base = Math.min(vw, vh) * (0.28 + 0.32 * r.st) * r.depth;
    var hue = pick(HUES), hue2 = pick(HUES);
    var gold = r.kind === "willow" || (r.kind === "chrys" && Math.random() < 0.5);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + rnd(-0.05, 0.05), sp;
      if (r.kind === "ring") sp = base * rnd(0.95, 1.05);
      else sp = base * Math.cbrt(Math.random()) * rnd(0.85, 1.1);
      var h = r.kind === "double" && i % 2 ? hue2 : hue;
      FW.sparks.push({
        x: r.x1, y: r.y1, px: r.x1, py: r.y1, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * (r.kind === "ring" ? 0.55 : 1),
        life: 0, max: gold ? rnd(2.2, 3.2) : rnd(1.2, 2.0), drag: gold ? 2.2 : 1.6, grav: gold ? 40 : 60,
        hue: gold ? "gold" : h, size: (1.6 + r.st * 1.4) * r.depth, tw: r.kind === "chrys" ? rnd(10, 25) : 0
      });
    }
    if (r.kind === "double") {
      for (i = 0; i < n * 0.5; i++) {
        a = Math.random() * Math.PI * 2; sp = base * 0.45 * Math.cbrt(Math.random());
        FW.sparks.push({ x: r.x1, y: r.y1, px: r.x1, py: r.y1, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: rnd(0.9, 1.4), drag: 1.8, grav: 50, hue: "gold", size: 1.4 * r.depth, tw: 18 });
      }
    }
    FW.flashes.push({ x: r.x1, y: r.y1, life: 0, max: 0.5, r: base * 2.2, hue: gold ? "gold" : hue, st: r.st });
  }

  function stepFireworks(dt) {
    var now = showClock();
    for (var i = FW.rockets.length - 1; i >= 0; i--) {
      var r = FW.rockets[i];
      if (now >= r.t1) { explode(r); FW.rockets.splice(i, 1); continue; }
      var k = clamp((now - r.t0) / Math.max(0.01, r.t1 - r.t0), 0, 1), e = 1 - (1 - k) * (1 - k);
      r.x = lerp(r.x0, r.x1, e); r.y = lerp(r.y0, r.y1, e);
      if (Math.random() < 0.9) FW.sparks.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: rnd(-8, 8), vy: rnd(10, 40), life: 0, max: rnd(0.3, 0.6), drag: 2, grav: 30, hue: "gold", size: 1.1 * r.depth, tw: 0, trail: true });
    }
    for (i = FW.sparks.length - 1; i >= 0; i--) {
      var p = FW.sparks[i];
      p.life += dt;
      if (p.life >= p.max) { FW.sparks[i] = FW.sparks[FW.sparks.length - 1]; FW.sparks.pop(); continue; }
      p.px = p.x; p.py = p.y;
      var d = Math.exp(-p.drag * dt);
      p.vx *= d; p.vy = p.vy * d + p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (i = FW.flashes.length - 1; i >= 0; i--) { FW.flashes[i].life += dt; if (FW.flashes[i].life > FW.flashes[i].max) FW.flashes.splice(i, 1); }
  }

  function drawFireworks(T) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < FW.flashes.length; i++) {
      var f = FW.flashes[i], k = f.life / f.max;
      ctx.globalAlpha = (1 - k) * (1 - k) * (0.25 + 0.3 * f.st);
      var spr = FLASH[f.hue] || FLASH.gold;
      ctx.drawImage(spr, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    ctx.lineCap = "round";
    for (i = 0; i < FW.sparks.length; i++) {
      var p = FW.sparks[i], kk = p.life / p.max, al = (1 - kk) * (1 - kk * 0.5);
      if (p.tw && Math.sin(p.life * p.tw + i) < -0.3 && kk > 0.4) continue;
      var col = p.hue === "gold" ? "rgba(255,200,110," : "hsla(" + p.hue + ",100%,68%,";
      ctx.globalAlpha = al;
      ctx.strokeStyle = col + "0.9)";
      ctx.lineWidth = p.size * (p.trail ? 0.8 : 1);
      ctx.beginPath(); ctx.moveTo(p.px - (p.x - p.px) * 2, p.py - (p.y - p.py) * 2); ctx.lineTo(p.x, p.y); ctx.stroke();
      var s = p.size * 3.2;
      ctx.drawImage(SPARK[p.hue] || SPARK.gold, p.x - s, p.y - s, s * 2, s * 2);
    }
    for (i = 0; i < FW.rockets.length; i++) {
      var r = FW.rockets[i];
      ctx.globalAlpha = 1; var rs = 5 * r.depth;
      ctx.drawImage(SPARK.gold, r.x - rs, r.y - rs, rs * 2, rs * 2);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }

  /* ------------------------------------------------------------- the match
     Ported from Burn Notes: pick the match up, rasp it fast over the striker, bring the flame to the fuel. */
  var MATCH_LIFE = 28, STICK = 112, HEAD_R = 7;
  var held = null, dropped = [], matchAvailable = true, matchIn = 1;
  var P = { smoke: [], embers: [] };

  function trayMatch() { return { x: box.x + 40, y: box.y + box.h - 22, len: box.w - 70 }; }
  function striker() { return { x: box.x, y: box.y, w: box.w, h: 20 }; }
  function hitTray(x, y) {
    var m = trayMatch();
    return x > m.x - 20 && x < m.x + m.len + 14 && y > m.y - 24 && y < m.y + 22;
  }

  function pickUp(e) {
    var hasInk = strokes.length > 0;
    if (!hasInk) { boxShake = 0.4; setHint(t("hintEmpty"), true); return; }
    Snd.ensure(); Snd.pick();
    var m = trayMatch();
    held = {
      id: e.pointerId, touch: e.pointerType === "touch",
      hx: m.x, hy: m.y, px: e.clientX, py: e.clientY, ang: Math.PI, vx: 0, vy: 0, speed: 0,
      lit: false, litT: 0, scrape: 0, offStrip: 0, contact: 0, out: false, failHint: false
    };
    matchAvailable = false; matchIn = 0;
    updateHint();
  }

  function releaseMatch() {
    if (!held) return;
    var m = held; held = null;
    if (m.litT > 0) {
      Snd.matchOut();
      dropped.push({ x: m.hx, y: m.hy, ang: m.ang, vx: m.vx * 0.3, vy: Math.min(0, m.vy * 0.3) - 60, va: rnd(-4, 4), lit: m.lit, litT: m.litT, life: 0 });
      setTimeout(function () { matchAvailable = true; updateHint(); }, 700);
    } else { matchAvailable = true; }
    updateHint();
  }

  function updateMatch(dt, T) {
    var m = held;
    if (m) {
      var off = m.touch ? 82 : 52;
      var tilt = clamp(-m.vx * 0.0009, -0.45, 0.45), targetAng = 1.18 + tilt;
      var da = targetAng - m.ang;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      m.ang += da * Math.min(1, dt * 12);
      var tx = m.px - Math.cos(m.ang) * off, ty = m.py - Math.sin(m.ang) * off;
      var follow = Math.min(1, dt * 30);
      var nx = m.hx + (tx - m.hx) * follow, ny = m.hy + (ty - m.hy) * follow;
      var ivx = (nx - m.hx) / Math.max(dt, 0.001), ivy = (ny - m.hy) / Math.max(dt, 0.001);
      m.vx += (ivx - m.vx) * Math.min(1, dt * 20); m.vy += (ivy - m.vy) * Math.min(1, dt * 20);
      m.hx = nx; m.hy = ny;
      m.speed = Math.sqrt(ivx * ivx + ivy * ivy);

      if (!m.lit && !m.out) {
        var s = striker();
        var on = m.hx > s.x - 4 && m.hx < s.x + s.w + 4 && m.hy > s.y - 10 && m.hy < s.y + s.h + 6;
        strikerHot = on && m.speed > 250;
        if (on && m.speed > 120) {
          m.offStrip = 0;
          var x = clamp((m.speed - 120) / 900, 0, 1);
          if (Math.random() < dt * 40) Snd.scrape(x);
          if (Math.random() < x * dt * 50) P.embers.push({ x: m.hx + rnd(-3, 3), y: m.hy + rnd(-2, 2), vx: -m.vx * rnd(0.05, 0.2) + rnd(-40, 40), vy: rnd(-120, -20), g: 260, life: 0, max: rnd(0.2, 0.5), size: rnd(0.8, 1.6), seed: rnd(0, 6) });
          if (m.speed > 380) m.scrape += m.speed * dt;
          if (m.scrape > 70) lightMatch(m);
        } else if ((m.offStrip += dt) > 0.35) {
          if (m.scrape > 15 && !m.failHint) { m.failHint = true; setHint(t("hintStrike"), true); }
          m.scrape = 0;
        }
      } else strikerHot = false;

      if (m.lit) {
        m.litT += dt;
        if (m.litT > MATCH_LIFE) {
          m.lit = false; m.out = true; Snd.matchOut(); puff(m.hx, m.hy);
          setHint(t("hintOut"), true);
          var mm = m; setTimeout(function () { if (held === mm) releaseMatch(); }, 700);
        } else if (lan && lan.state === "write") {
          var fp = localToScreen(FUEL.x, FUEL.y), dx = m.hx - fp.x, dy = (m.hy - 10) - fp.y;
          var reach = Math.max(26, 60 * lan.s);
          if (dx * dx + dy * dy < reach * reach) {
            m.contact += dt;
            if (m.contact > 0.1) setHint(t("hintHold"));
            if (m.contact > 0.4) igniteLantern();
          } else m.contact = Math.max(0, m.contact - dt * 2);
        }
        if (m.lit && Math.random() < dt * 6) P.embers.push({ x: m.hx, y: m.hy - 14, vx: rnd(-15, 15), vy: rnd(-70, -30), life: 0, max: rnd(0.5, 1.1), size: rnd(0.8, 1.5), seed: rnd(0, 6) });
        if (m.lit && Math.random() < dt * 2.5) P.smoke.push({ x: m.hx, y: m.hy - 30, vx: rnd(-4, 4), vy: rnd(-30, -18), life: 0, max: rnd(1.4, 2.2), size: rnd(5, 9), seed: rnd(0, 6) });
      }
    } else strikerHot = false;
    for (var i = dropped.length - 1; i >= 0; i--) {
      var d = dropped[i];
      d.life += dt; d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.ang += d.va * dt;
      if (d.lit && d.life > 0.25) { d.lit = false; puff(d.x, d.y); }
      if (d.y > vh + 160 || d.life > 3) dropped.splice(i, 1);
    }
    if (matchAvailable && matchIn < 1) matchIn = Math.min(1, matchIn + dt * 2.5);
  }

  function lightMatch(m) {
    m.lit = true; m.litT = 0.001; m.scrape = 0; strikerHot = false;
    Snd.flare();
    if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {}
    for (var k = 0; k < 26; k++) {
      var a = rnd(0, 6.28), sp = rnd(60, 260);
      P.embers.push({ x: m.hx, y: m.hy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 320, life: 0, max: rnd(0.25, 0.7), size: rnd(0.9, 1.8), seed: rnd(0, 6) });
    }
    setHint(t("hintLit"));
  }
  function puff(x, y) {
    for (var k = 0; k < 4; k++) P.smoke.push({ x: x + rnd(-3, 3), y: y - 4, vx: rnd(-6, 6), vy: rnd(-34, -18), life: 0, max: rnd(1.4, 2.4), size: rnd(5, 9), seed: rnd(0, 6) });
  }

  function stepParticles(dt, T) {
    function age(list, fn) {
      for (var i = list.length - 1; i >= 0; i--) {
        var p = list[i]; p.life += dt;
        if (p.life >= p.max) { list[i] = list[list.length - 1]; list.pop(); continue; }
        fn(p);
      }
    }
    age(P.smoke, function (p) { p.vx += Math.sin(T * 1.3 + p.seed) * 10 * dt; p.vy -= 6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; });
    age(P.embers, function (p) { p.vx += Math.sin(T * 4 + p.seed * 3) * 90 * dt; p.vx *= 0.985; p.vy += (p.g || 22) * dt; p.x += p.vx * dt; p.y += p.vy * dt; });
  }
  function drawParticles() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var i, p, k;
    for (i = 0; i < P.smoke.length; i++) {
      p = P.smoke[i]; k = p.life / p.max; var sz = p.size * (1 + k * 2.4);
      ctx.globalAlpha = Math.min(1, k * 6) * (1 - k) * 0.5;
      ctx.drawImage(SPR.smoke, p.x - sz, p.y - sz, sz * 2, sz * 2);
    }
    ctx.globalCompositeOperation = "lighter";
    for (i = 0; i < P.embers.length; i++) {
      p = P.embers[i]; k = p.life / p.max;
      ctx.globalAlpha = (1 - k) * (0.6 + 0.4 * Math.sin(p.life * 22 + p.seed * 5));
      var es = p.size * 3; ctx.drawImage(SPR.ember, p.x - es, p.y - es, es * 2, es * 2);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }

  function drawMatchFlame(x, y, size, lean, T, flare) {
    if (size <= 0.01) return;
    var fl = 1 + 0.08 * Math.sin(T * 23) + 0.06 * Math.sin(T * 37 + 1.3);
    var h = 30 * size * fl * (1 + flare * 0.9), w = 8.5 * size * (1 + flare * 0.6);
    ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = "lighter";
    var gr = 70 * size * (1 + flare);
    ctx.globalAlpha = 0.7 + 0.15 * Math.sin(T * 17);
    ctx.drawImage(SPR.glow, -gr, -gr - h * 0.35, gr * 2, gr * 2);
    ctx.globalAlpha = 1;
    var tipX = lean * h + Math.sin(T * 11) * 1.2;
    function tear(scale, stops) {
      var hh = h * scale, ww = w * scale, g = ctx.createLinearGradient(0, 4, 0, -hh);
      stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 5 * scale);
      ctx.bezierCurveTo(ww * 1.15, 4 * scale, ww * 0.95, -hh * 0.42, tipX * scale, -hh);
      ctx.bezierCurveTo(-ww * 0.95, -hh * 0.42, -ww * 1.15, 4 * scale, 0, 5 * scale); ctx.fill();
    }
    tear(1, [[0, "rgba(90,120,255,0.55)"], [0.18, "rgba(255,170,60,0.85)"], [0.6, "rgba(255,110,30,0.6)"], [1, "rgba(255,70,10,0)"]]);
    tear(0.62, [[0, "rgba(120,160,255,0.65)"], [0.25, "rgba(255,245,200,0.95)"], [0.75, "rgba(255,210,120,0.7)"], [1, "rgba(255,180,80,0)"]]);
    ctx.restore();
  }

  function drawStick(x, y, ang, litT, lit, T, alpha, len) {
    len = len || STICK;
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(4, 1, len, 6);
    var charLen = litT > 0 ? Math.min(len * 0.85, 6 + len * 0.85 * (litT / MATCH_LIFE)) : 0;
    var wood = ctx.createLinearGradient(0, -3, 0, 3);
    wood.addColorStop(0, "#f2d6a2"); wood.addColorStop(0.6, "#d7b276"); wood.addColorStop(1, "#b38c52");
    ctx.fillStyle = wood; ctx.fillRect(0, -3, len, 6);
    if (charLen > 0) {
      var ch = ctx.createLinearGradient(0, 0, charLen + 8, 0);
      ch.addColorStop(0, "#1b1410"); ch.addColorStop(charLen / (charLen + 8), "#2b1d14"); ch.addColorStop(1, "rgba(60,35,20,0)");
      ctx.fillStyle = ch; ctx.fillRect(0, -3.2, charLen + 8, 6.4);
      if (lit) {
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "rgba(255,120,40," + (0.35 + 0.2 * Math.sin(T * 19)) + ")";
        ctx.fillRect(charLen - 3, -3, 4, 6);
        ctx.globalCompositeOperation = "source-over";
      }
    }
    ctx.beginPath(); ctx.ellipse(-1, 0, HEAD_R + 1.5, HEAD_R - 0.5, 0, 0, Math.PI * 2);
    var hg = ctx.createRadialGradient(-3, -2, 0, -1, 0, HEAD_R + 2);
    if (litT > 0) { hg.addColorStop(0, lit ? "#5a2a14" : "#2a2420"); hg.addColorStop(1, "#141010"); }
    else { hg.addColorStop(0, "#d9473a"); hg.addColorStop(0.6, "#9b2016"); hg.addColorStop(1, "#6e140d"); }
    ctx.fillStyle = hg; ctx.fill();
    ctx.restore();
  }

  var strikerHot = false, boxShake = 0;
  function drawMatchbox(T, dt) {
    if (box.alpha <= 0.01) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var sx = 0;
    if (boxShake > 0) { boxShake = Math.max(0, boxShake - dt); sx = Math.sin(boxShake * 50) * 6 * (boxShake / 0.4); }
    var yOff = (1 - box.alpha) * 60;
    ctx.save(); ctx.globalAlpha = box.alpha; ctx.translate(sx, yOff);
    var x = box.x, y = box.y, w = box.w, h = box.h;
    ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10;
    var face = ctx.createLinearGradient(0, y + 20, 0, y + h);
    face.addColorStop(0, "#b8352a"); face.addColorStop(1, "#8b2119");
    ctx.fillStyle = face; roundRect(x, y + 20, w, h - 20, [2, 2, 8, 8]); ctx.fill();
    ctx.shadowColor = "transparent";
    var st = ctx.createLinearGradient(0, y, 0, y + 20);
    st.addColorStop(0, "#5a3322"); st.addColorStop(1, "#3a1f14");
    ctx.fillStyle = st; roundRect(x, y, w, 21, [6, 6, 2, 2]); ctx.fill();
    // Grit on the striker.
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    for (var i = 0; i < 70; i++) { var gx = x + 4 + ((i * 37) % (w - 8)), gy = y + 3 + ((i * 13) % 15); ctx.fillRect(gx, gy, 1.2, 1.2); }
    if (strikerHot) { ctx.shadowColor = "rgba(255,150,60,0.7)"; ctx.shadowBlur = 16; ctx.strokeStyle = "rgba(255,170,80,0.5)"; ctx.lineWidth = 1.5; roundRect(x, y, w, 21, [6, 6, 2, 2]); ctx.stroke(); ctx.shadowColor = "transparent"; }
    ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(x + 2, y + 21, w - 4, 1);
    ctx.fillStyle = "rgba(246,223,184,0.9)"; ctx.font = "800 11px system-ui, sans-serif"; ctx.textBaseline = "top";
    ctx.fillText((lang === "zh" ? "🔥 " : "") + t("boxLabel"), x + 12, y + 27);
    ctx.restore();
    // The match in the tray.
    if (matchAvailable && lan && lan.state === "write") {
      var m = trayMatch();
      ctx.save(); ctx.globalAlpha = box.alpha * matchIn; ctx.translate(sx, yOff + (1 - matchIn) * 10);
      ctx.restore();
      ctx.setTransform(dpr, 0, 0, dpr, sx * dpr, (yOff + (1 - matchIn) * 10) * dpr);
      drawStick(m.x, m.y, 0, 0, false, T, box.alpha * matchIn, m.len);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.rect(x, y, w, h);
  }

  function drawMatches(T) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (var i = 0; i < dropped.length; i++) {
      var d = dropped[i];
      drawStick(d.x, d.y, d.ang, d.litT, d.lit, T, Math.max(0, 1 - d.life / 1.2));
      if (d.lit) drawMatchFlame(d.x, d.y - 3, 0.8 * (1 - d.life / 0.25), 0, T, 0);
    }
    var m = held; if (!m) return;
    drawStick(m.hx, m.hy, m.ang, m.litT, m.lit, T);
    if (m.lit) {
      var flare = m.litT < 0.5 ? 1 - m.litT / 0.5 : 0, dying = MATCH_LIFE - m.litT < 2 ? (MATCH_LIFE - m.litT) / 2 : 1;
      drawMatchFlame(m.hx, m.hy - 2, (0.85 + 0.15 * dying) * dying, clamp(-m.vx / 900, -0.9, 0.9), T, flare);
    }
  }

  /* ---------------------------------------------------------- the story */
  var FLY_TIME = 27;
  function igniteLantern() {
    if (!lan || lan.state !== "write") return;
    lan.state = "warm"; lan.t = 0;
    Snd.ignite();
    if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
    $("tools").classList.add("off");
    setHint(t("hintWarm"));
    var m = held;
    // The job is done: drop the match after a moment.
    setTimeout(function () { if (held === m) { releaseMatch(); } }, 900);
    for (var k = 0; k < 20; k++) {
      var f = localToScreen(FUEL.x, FUEL.y), a = rnd(0, 6.28), sp = rnd(40, 160);
      P.embers.push({ x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, g: 200, life: 0, max: rnd(0.3, 0.8), size: rnd(0.9, 1.8), seed: rnd(0, 6) });
    }
  }

  function startFlight() {
    lan.state = "fly"; lan.ft = 0;
    lan.x0 = lan.x; lan.y0 = lan.y; lan.s0 = lan.s;
    setHint(t("hintFly"));
    startShow();
    spawnRate = 2;
    // A first wave of lanterns from all over the valley.
    for (var i = 0; i < 18; i++) { spawnSky(true); sky[sky.length - 1].y += rnd(0, 60); }
    var n = (parseInt(LS.get("sky-lantern-count", "0"), 10) || 0) + 1;
    LS.set("sky-lantern-count", n);
  }

  function updateLantern(dt, T) {
    var L = lan; if (!L) return;
    if (L.state === "write") {
      L.enter = Math.min(1, L.enter + dt * 1.6);
      var e = smooth(L.enter);
      L.alpha = e; L.x = home.x; L.y = home.y + (1 - e) * 40; L.s = home.s;
      L.rot = Math.sin(T * 0.8) * 0.006;
    } else if (L.state === "warm") {
      L.t += dt;
      L.lit = smooth(L.t / 2.6);
      L.rot = Math.sin(T * 1.6) * 0.012 * L.lit;
      L.y = home.y - Math.sin(L.t * 3) * 2 * L.lit - smooth((L.t - 2) / 1.2) * 14;
      Snd.level("fire", 0.18 + 0.12 * L.lit, 0.3);
      if (L.t > 3.1) startFlight();
    } else if (L.state === "fly") {
      L.ft += dt;
      var tt = L.ft;
      var sc = Math.exp(-0.125 * tt);
      L.s = L.s0 * sc;
      var start = smooth(tt / 2.5);
      var targetY = vh * 0.12;
      var k = (1 - Math.exp(-tt / 5.5)) * start;
      // Keep the lantern centre on its path while it shrinks (L.y is its top edge).
      var centre = lerp(L.y0 + LH * L.s0 * 0.5, targetY, k);
      L.x = L.x0 + L.wind * vw * 0.16 * (1 - Math.exp(-tt / 9)) + Math.sin(tt * 0.7) * 14 * sc;
      L.y = centre - LH * L.s * 0.5;
      L.rot = Math.sin(tt * 1.1) * 0.03 * sc;
      L.alpha = tt < FLY_TIME - 4 ? 1 : clamp((FLY_TIME - tt) / 4, 0, 1);
      Snd.level("fire", 0.3 * Math.max(0.05, sc * 1.4), 0.4);
      spawnRate = lerp(2, reduceMotion ? 4 : (isMobile ? 7 : 9), smooth(tt / 14));
      box.alpha = Math.max(0, box.alpha - dt * 1.5);
      if (tt > 3) hintOff(true);
      if (tt > FLY_TIME - 2.2 && !L.captionAt) L.captionAt = T;
      if (tt >= FLY_TIME) { L.state = "gone"; finishFlight(); }
    }
  }

  var resultLine = "";
  function finishFlight() {
    // Fade the recorded sound out, then stop the recording.
    if (Snd.recGain && Rec.state === "rec") Snd.recGain.gain.setTargetAtTime(0.0001, Snd.now(), 0.35);
    Snd.stop("fire", 0.6);
    setTimeout(function () { Rec.stop(); updateResult(); }, Rec.state === "rec" ? 1500 : 0);
    resultLine = pick(t("lines"));
    setTimeout(showResult, 900);
  }

  function showResult() {
    var n = parseInt(LS.get("sky-lantern-count", "1"), 10) || 1;
    $("rLine").textContent = resultLine;
    $("rSub").textContent = t("sub")(n);
    $("result").hidden = false;
    updateResult();
  }

  function updateResult() {
    if (sharePanel) sharePanel.update();
    if ($("result").hidden) return;
    var btn = $("dlBtn"), note = $("rNote"), label = $("dlLabel");
    var canShare = false;
    if (Rec.state === "done" && Rec.blob && isMobile && navigator.canShare) {
      try { canShare = navigator.canShare({ files: [new File([Rec.blob], "x." + Rec.ext, { type: Rec.blob.type })] }); } catch (e) {}
    }
    label.textContent = canShare && isIOS ? t("share") : t("download");
    if (!Rec.supported()) { btn.hidden = true; note.textContent = t("noRec"); return; }
    btn.hidden = false;
    if (Rec.state === "done") {
      btn.disabled = false;
      note.textContent = t("videoInfo")(Math.round(Rec.duration), (Rec.blob.size / 1048576).toFixed(1), Rec.ext.toUpperCase());
    } else if (Rec.state === "failed" || Rec.state === "idle") {
      btn.disabled = true; note.textContent = t("recFail");
    } else { btn.disabled = true; note.textContent = t("making"); }
  }

  function fileName() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return "sky-lantern-" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + "." + Rec.ext;
  }
  function downloadVideo() {
    if (Rec.state !== "done" || !Rec.blob) return;
    var name = fileName();
    if (isIOS && navigator.canShare && navigator.share) {
      try {
        var file = new File([Rec.blob], name, { type: Rec.blob.type });
        if (navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
      } catch (e) {}
    }
    var a = document.createElement("a");
    a.href = Rec.url; a.download = name; a.rel = "noopener";
    document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); }, 1000);
  }

  function again() {
    $("result").hidden = true;
    Rec.reset();
    if (show) { Snd.endShow(1.5); show = null; }
    FW.rockets.length = 0;
    spawnRate = 0.25;
    box.alpha = 1; matchAvailable = true; matchIn = 0;
    $("tools").classList.remove("off");
    newLantern();
    buildComp(0);
    hintOff(false);
    updateHint();
  }

  /* ------------------------------------------------------------ drawing input */
  var drawing = null;
  function onDown(e) {
    if (!$("sheet").hidden) return;
    var x = e.clientX, y = e.clientY;
    Snd.ensure();
    if (held) return;
    if (lan && lan.state === "write") {
      if (matchAvailable && hitTray(x, y)) {
        try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        pickUp(e); return;
      }
      var p = lanternToLocal(x, y);
      if (ctxHit(p)) {
        try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        if (Rec.state === "idle" || Rec.state === "failed") Rec.start();
        drawing = { id: e.pointerId, last: p, lt: performance.now() };
        curStroke = { color: INKS[inkIdx], size: SIZES[sizeIdx], pts: [[p.x, p.y, 1]] };
        strokes.push(curStroke);
        drawStroke(curStroke, 1);
        compDirty = true;
        updateHint();
      }
    }
  }
  var hitG = document.createElement("canvas").getContext("2d");
  function ctxHit(p) { return hitG.isPointInPath(lanternPath, p.x, p.y) && p.y < 636; }

  function onMove(e) {
    if (held && e.pointerId === held.id) { held.px = e.clientX; held.py = e.clientY; return; }
    if (!drawing || e.pointerId !== drawing.id || !curStroke) return;
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    if (!evs.length) evs = [e];
    var before = curStroke.pts.length;
    for (var i = 0; i < evs.length; i++) {
      var p = lanternToLocal(evs[i].clientX, evs[i].clientY), l = drawing.last;
      var dx = p.x - l.x, dy = p.y - l.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 1.2) continue;
      var now = performance.now(), dtm = Math.max(1, now - drawing.lt);
      var v = d / dtm; // local units per ms
      var w = clamp(1.25 - v * 0.35, 0.45, 1.25);
      var prevW = curStroke.pts[curStroke.pts.length - 1][2];
      curStroke.pts.push([p.x, p.y, prevW + (w - prevW) * 0.35]);
      drawing.last = p; drawing.lt = now;
      Snd.pen(clamp(v * 0.8, 0, 1));
    }
    if (curStroke.pts.length > before) { drawStroke(curStroke, Math.max(1, before)); compDirty = true; }
  }
  function onUp(e) {
    if (held && e.pointerId === held.id) { releaseMatch(); return; }
    if (drawing && e.pointerId === drawing.id) { drawing = null; curStroke = null; Snd.level("pen", 0.0001, 0.04); updateHint(); }
  }

  /* ------------------------------------------------------------- hints & UI */
  var hintEl = $("hint"), hintTimer = 0;
  function setHint(text, warn) {
    hintEl.textContent = text; hintEl.classList.toggle("warn", !!warn);
    clearTimeout(hintTimer);
    if (warn) hintTimer = setTimeout(updateHint, 2600);
  }
  function hintOff(off) { hintEl.classList.toggle("off", !!off); }
  function updateHint() {
    if (!lan) return;
    if (lan.state === "warm") return setHint(t("hintWarm"));
    if (lan.state === "fly" || lan.state === "gone") return setHint(t("hintFly"));
    if (held && held.lit) return setHint(t("hintLit"));
    if (held) return setHint(t("hintReady"));
    setHint(strokes.length ? t("hintReady") : t("hintDraw"));
  }

  function buildTools() {
    var papers = $("papers"), inks = $("inks");
    papers.innerHTML = ""; inks.innerHTML = "";
    Object.keys(PAPERS).forEach(function (k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "sw paper"; b.style.background = PAPERS[k].swatch;
      b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(k === paperKind)); b.title = t(k); b.setAttribute("aria-label", t(k));
      b.addEventListener("click", function () {
        paperKind = k; LS.set("sky-lantern-paper", k); makeTexture(); buildTools();
      });
      papers.appendChild(b);
    });
    INKS.forEach(function (c, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "sw"; b.style.background = c;
      b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(i === inkIdx)); b.setAttribute("aria-label", c);
      b.addEventListener("click", function () { inkIdx = i; LS.set("sky-lantern-ink", i); buildTools(); });
      inks.appendChild(b);
    });
    $("sizeBtn").querySelector(".dot").style.setProperty("--d", (4 + sizeIdx * 4) + "px");
    $("sizeBtn").style.color = INKS[inkIdx] === "#1b130d" ? "#f4e9d8" : INKS[inkIdx];
  }

  function applyLang() {
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
    document.title = lang === "zh" ? "放飞孔明灯 · Sky Lanterns" : "Sky Lanterns · Make a wish";
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      var v = t(el.getAttribute("data-i18n")); if (typeof v === "string") el.textContent = v;
    });
    $("langBtn").textContent = lang === "zh" ? "EN" : "中";
    updateSoundBtn(); updateCredits(); buildTools(); updateHint(); updateResult();
    if (!$("result").hidden) { $("rSub").textContent = t("sub")(parseInt(LS.get("sky-lantern-count", "1"), 10) || 1); }
  }
  function updateCredits() { $("credits").textContent = Snd.realFireworks ? t("creditsReal") : t("creditsSynth"); }

  var ICON_ON = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
  var ICON_OFF = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>';
  function updateSoundBtn() {
    var b = $("soundBtn"); b.innerHTML = Snd.on ? ICON_ON : ICON_OFF;
    b.setAttribute("aria-label", Snd.on ? t("soundOn") : t("soundOff")); b.title = Snd.on ? t("soundOn") : t("soundOff");
  }

  /* --------------------------------------------------------------- the loop */
  var lastNow = 0, T = 0;
  function frame(now) {
    var dt = Math.min(0.05, Math.max(0, (now - (lastNow || now)) / 1000));
    lastNow = now; T += dt;

    updateLantern(dt, T);
    updateMatch(dt, T);
    stepSky(dt);
    stepShow();
    stepFireworks(dt);
    stepParticles(dt, T);
    if (show && show.done && lan && lan.state === "gone") { show = null; spawnRate = 0.6; }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(skyCv, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i]; ctx.globalAlpha = 0.35 + 0.35 * Math.sin(T * s.r + s.p);
      ctx.fillStyle = "#fff"; ctx.fillRect(s.x, s.y, s.s * 1.4, s.s * 1.4);
    }
    ctx.globalAlpha = 1;
    drawFireworks(T);
    // Far lanterns behind the hills' rim, the main lantern, then the nearer ones in front of it.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var mainSize = lan && lan.state !== "gone" ? LH * lan.s * 0.4 : 1e9;
    var front = [];
    for (i = 0; i < sky.length; i++) { if (sky[i].size > mainSize) front.push(sky[i]); else drawSkyLantern(sky[i], T); }
    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(hillCv, 0, 0);
    drawLantern(T);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (i = 0; i < front.length; i++) drawSkyLantern(front[i], T);
    ctx.globalAlpha = 1;
    drawMatchbox(T, dt);
    drawParticles();
    drawMatches(T);
    drawCaption(T);
    requestAnimationFrame(frame);
  }

  function drawCaption(T) {
    if (!lan || !lan.captionAt) return;
    var k = clamp((T - lan.captionAt) / 1.4, 0, 1);
    if (k <= 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = smooth(k) * 0.95;
    ctx.fillStyle = "#ffe6c2"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(255,150,60,0.8)"; ctx.shadowBlur = 18;
    var fs = Math.round(Math.min(vw, 520) * 0.075);
    ctx.font = "600 " + fs + "px 'Kaiti SC','STKaiti','KaiTi',serif";
    ctx.fillText(t("caption"), vw / 2, vh * 0.3);
    ctx.shadowBlur = 0;
    ctx.font = "500 " + Math.round(fs * 0.38) + "px system-ui, sans-serif";
    ctx.fillStyle = "rgba(230,225,245,0.75)";
    var d = new Date();
    ctx.fillText(d.getFullYear() + "." + (d.getMonth() + 1) + "." + d.getDate() + "  ·  Tessecos Studio", vw / 2, vh * 0.3 + fs * 0.95);
    ctx.textAlign = "left"; ctx.globalAlpha = 1; ctx.shadowColor = "transparent";
  }

  /* ---------------------------------------------------------------- install */
  var deferredPrompt = null;
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  function updateInstallText() { $("installText").textContent = standalone ? t("installDone") : isIOS ? t("installIOS") : t("installChrome"); }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredPrompt = e; $("installBtn").hidden = false; });
  window.addEventListener("appinstalled", function () { deferredPrompt = null; $("installBtn").hidden = true; standalone = true; updateInstallText(); });
  if (isIOS && !standalone) $("installBtn").hidden = false;
  $("installBtn").addEventListener("click", function () {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; $("installBtn").hidden = true; }, function () {});
    } else openSheet();
  });
  function openSheet() {
    var n = parseInt(LS.get("sky-lantern-count", "0"), 10) || 0;
    $("sheetCount").textContent = n ? t("count")(n) : "";
    updateInstallText(); $("sheet").hidden = false;
  }
  function closeSheet() { $("sheet").hidden = true; }
  var toastTimer = 0;
  function toast(msg) {
    var el = $("toast"); el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  /* ----------------------------------------------------------------- wiring */
  cv.addEventListener("pointerdown", onDown);
  cv.addEventListener("pointermove", onMove);
  cv.addEventListener("pointerup", onUp);
  cv.addEventListener("pointercancel", onUp);
  cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  $("sizeBtn").addEventListener("click", function () { sizeIdx = (sizeIdx + 1) % SIZES.length; LS.set("sky-lantern-size", sizeIdx); buildTools(); });
  $("undoBtn").addEventListener("click", function () { if (lan && lan.state === "write" && strokes.length) { strokes.pop(); redrawInk(); updateHint(); } });
  $("clearBtn").addEventListener("click", function () { if (lan && lan.state === "write" && strokes.length) { strokes = []; redrawInk(); updateHint(); } });
  $("dlBtn").addEventListener("click", downloadVideo);
  $("againBtn").addEventListener("click", again);

  // Share panel on the result card: the recorded video via the share sheet, plus share links for the page.
  var shareFile = null, shareFileBlob = null;
  function currentShareFile() {
    if (Rec.state !== "done" || !Rec.blob) return null;
    if (shareFileBlob !== Rec.blob) {
      shareFileBlob = Rec.blob;
      try { shareFile = new File([Rec.blob], fileName(), { type: Rec.blob.type }); } catch (e) { shareFile = null; }
    }
    return shareFile;
  }
  var sharePanel = window.FarlandShare ? window.FarlandShare.mount($("shareSlot"), {
    url: "https://tessecos.com/sky-lantern/",
    labels: function () {
      return { shareVideo: t("shareVideo"), shareLink: t("shareLink"), copyLink: t("copyLink"), copied: t("copied"),
        copyFail: t("copyFail"), shareFail: t("shareFail"), appHint: t("appHint") };
    },
    text: function () { return t("shareText"); },
    title: function () { return t("title"); },
    file: currentShareFile,
    toast: toast
  }) : null;
  $("soundBtn").addEventListener("click", function () { Snd.toggle(); updateSoundBtn(); });
  $("langBtn").addEventListener("click", function () { lang = lang === "zh" ? "en" : "zh"; LS.set("farland-lang", lang); applyLang(); });
  $("menuBtn").addEventListener("click", openSheet);
  $("sheetClose").addEventListener("click", closeSheet);
  $("sheet").addEventListener("click", function (e) { if (e.target === $("sheet")) closeSheet(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
  var resizeTimer = 0;
  window.addEventListener("resize", function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(sizeCanvas, 120); });

  Snd.preload();
  makeTexture();
  applyLang();
  sizeCanvas();
  newLantern();
  for (var s0 = 0; s0 < 10; s0++) { spawnSky(false); var l0 = sky[sky.length - 1]; l0.y = rnd(0.15, 0.75) * vh; l0.age = 5; }
  updateHint();
  requestAnimationFrame(frame);

  // Test hook for automated checks (no effect on normal use).
  window.__skyLantern = {
    state: function () { return { lan: lan && lan.state, ft: lan && lan.ft, rec: Rec.state, mime: Rec.mime, sky: sky.length, sparks: FW.sparks.length, strokes: strokes.length, real: Snd.realFireworks, onsets: (Snd.onsets || FALLBACK_ONSETS).length, size: Rec.blob ? Rec.blob.size : 0 }; },
    ignite: igniteLantern, fuel: function () { return localToScreen(FUEL.x, FUEL.y); }, box: function () { return { x: box.x, y: box.y, w: box.w, h: box.h }; },
    lantern: function () { return { x: lan.x, y: lan.y, s: lan.s }; }
  };

  window.addEventListener("load", function () {
    if (window.FarlandStore && typeof window.FarlandStore.played === "function") window.FarlandStore.played("sky-lantern");
  });
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      var had = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register("sw.js", { scope: "./" }).then(function (reg) {
        var w = reg.installing;
        if (w && !had) w.addEventListener("statechange", function () { if (w.state === "activated") toast(t("offline")); });
      }).catch(function () {});
    });
  }
})();
