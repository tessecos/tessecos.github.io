/* Ambient Breath: breathing guidance + living scenes + an ambient sound mixer. No account, nothing uploaded. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var TRACKS = window.AmbientAudio.TRACKS;
  var audio = new window.AmbientAudio.Engine();

  var SCENES = [
    { id: "campfire", name: "Campfire", mix: { fire: 62, wind: 26 },
      icon: '<path d="M12 3c1 3 4 4.5 4 8.5A4 4 0 0 1 8 11.5c0-1.6.8-2.6 1.6-3.4.2 1.3.9 2 1.6 2.3C11 8 11 5.5 12 3z"/><path d="M5 20h14M7 17.5l10 2.5M17 17.5L7 20"/>' },
    { id: "rain", name: "Rainy Window", mix: { rain: 62, brown: 30 },
      icon: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M12 3.5v17M4 12h16"/><path d="M8 6.5v1.6M16 14.5v1.6M8.5 15v1.4"/>' },
    { id: "aurora", name: "Aurora", mix: { wind: 42, night: 34 },
      icon: '<path d="M3 15c3-6 6-8 9-4s6 1 9-5"/><path d="M3 19c3-4 6-5 9-2s6 1 9-3" opacity=".6"/>' },
    { id: "lake", name: "Moonlit Lake", mix: { water: 58, night: 30 },
      icon: '<path d="M16 3.5a6 6 0 1 0 4.5 8.5A5 5 0 0 1 16 3.5z"/><path d="M3 17c2-1 4-1 6 0s4 1 6 0 4-1 6 0M5 20.5c1.5-.7 3-.7 4.5 0s3 .7 4.5 0 3-.7 4.5 0"/>' }
  ];
  var MODES = [
    { id: "box", name: "Box Breathing", tag: "4-4-4-4", desc: "Focus and steady nerves", seq: [["in", 4], ["hold", 4], ["out", 4], ["hold", 4]] },
    { id: "sigh", name: "Physiological Sigh", tag: "2+1-6", desc: "Fast relief when anxiety spikes", seq: [["in", 2], ["pause", 0.4], ["in2", 1], ["out", 6]] },
    { id: "478", name: "4-7-8 Sleep", tag: "4-7-8", desc: "Slow down before sleep", seq: [["in", 4], ["hold", 7], ["out", 8]] },
    { id: "coherent", name: "Coherent Breathing", tag: "5.5-5.5", desc: "Everyday calm, great for beginners", seq: [["in", 5.5], ["out", 5.5]] },
    { id: "exhale", name: "Extended Exhale", tag: "4-6", desc: "A gentle, easier alternative to 4-7-8", seq: [["in", 4], ["out", 6]] },
    { id: "custom", name: "Custom", tag: "", desc: "Set your own timings" },
    { id: "ambient", name: "Ambient Only", tag: "", desc: "No guidance: just the scene and sound" }
  ];
  var PRESETS = [
    { id: "focus", name: "Deep Focus", desc: "Rainy window · Box breathing · rain and brown noise", scene: "rain", mode: "box", link: false, mix: { rain: 55, brown: 40 } },
    { id: "panic", name: "Panic Relief", desc: "Campfire · Physiological sigh · fire crackle, breath-synced", scene: "campfire", mode: "sigh", link: true, mix: { fire: 60, wind: 18 } },
    { id: "sleep", name: "Fall Asleep", desc: "Moonlit lake · 4-7-8 · water, crickets and brown noise", scene: "lake", mode: "478", link: true, mix: { water: 48, night: 32, brown: 18 } }
  ];
  var LABEL = { in: "Inhale", in2: "Inhale again", pause: "Inhale", hold: "Hold", out: "Exhale" };
  var CUSTOM_FIELDS = [["Inhale", 2, 12], ["Hold", 0, 12], ["Exhale", 2, 16], ["Hold after", 0, 12]];

  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function emptyMix() { var m = {}; TRACKS.forEach(function (t) { m[t.id] = 0; }); return m; }
  function mixFrom(o) { var m = emptyMix(); for (var k in o) if (k in m) m[k] = o[k]; return m; }

  // ---- state ---------------------------------------------------------------------------------------------------
  var STORE = "ambient-breath-v1";
  var S = { scene: "campfire", mode: "box", custom: [4, 4, 6, 0], vol: mixFrom(SCENES[0].mix), link: true, chime: false, touched: false };
  var fromLink = false;

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORE) || "null");
      if (saved && typeof saved === "object") apply(saved);
    } catch (e) {}
    var q = new URLSearchParams(location.search);
    if (q.has("s") || q.has("m") || q.has("v")) {
      var o = {};
      if (byId(SCENES, q.get("s"))) o.scene = q.get("s");
      if (byId(MODES, q.get("m"))) o.mode = q.get("m");
      if (q.has("t")) o.custom = q.get("t").split("-").map(Number);
      if (q.has("v")) {
        var parts = q.get("v").split(",").map(Number), vol = emptyMix();
        TRACKS.forEach(function (t, i) { vol[t.id] = parts[i]; });
        o.vol = vol; o.touched = true;
      }
      if (q.has("l")) o.link = q.get("l") === "1";
      if (q.has("c")) o.chime = q.get("c") === "1";
      apply(o);
      fromLink = true;
      try { history.replaceState(null, "", location.pathname); } catch (e) {}
    }
  }
  function apply(o) {
    if (byId(SCENES, o.scene)) S.scene = o.scene;
    if (byId(MODES, o.mode)) S.mode = o.mode;
    if (Array.isArray(o.custom) && o.custom.length === 4) {
      S.custom = o.custom.map(function (v, i) { var f = CUSTOM_FIELDS[i]; v = Math.round(+v * 2) / 2; return isFinite(v) ? Math.min(f[2], Math.max(f[1], v)) : 4; });
    }
    if (o.vol && typeof o.vol === "object") {
      TRACKS.forEach(function (t) { var v = Math.round(+o.vol[t.id]); S.vol[t.id] = isFinite(v) ? Math.min(100, Math.max(0, v)) : 0; });
    }
    if (typeof o.link === "boolean") S.link = o.link;
    if (typeof o.chime === "boolean") S.chime = o.chime;
    if (typeof o.touched === "boolean") S.touched = o.touched;
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }

  // ---- breathing timeline (seconds on the audio clock once sound has started) -----------------------------------
  var T = { seq: [], offs: [], cycle: 0, t0: 0 }, sched = { k: 0, chimed: -1 };
  var started = false;

  function clock() { return started && audio.ctx ? audio.now() : performance.now() / 1000; }
  function curMode() { return byId(MODES, S.mode); }
  function buildSeq() {
    var m = curMode(), raw = m.id === "custom" ? [["in", S.custom[0]], ["hold", S.custom[1]], ["out", S.custom[2]], ["hold", S.custom[3]]] : (m.seq || []);
    var lv = 0, out = [];
    raw.forEach(function (p) {
      if (!(p[1] > 0)) return;
      var kind = p[0], to = lv;
      if (kind === "in") to = m.id === "sigh" ? 0.72 : 1;
      else if (kind === "in2") to = 1;
      else if (kind === "out") to = 0;
      out.push({ kind: kind, dur: p[1], from: lv, to: to });
      lv = to;
    });
    return out;
  }
  function resetTimeline() {
    T.seq = S.mode === "ambient" ? [] : buildSeq();
    T.offs = []; T.cycle = 0;
    T.seq.forEach(function (p) { T.offs.push(T.cycle); T.cycle += p.dur; });
    T.t0 = clock() + 0.8;
    sched.k = 0; sched.chimed = -1;
    lastIdx = -2;
    if (started) audio.breathReset(S.link && T.seq.length ? 0 : null);
  }
  function ease(p) { return 0.5 - 0.5 * Math.cos(Math.PI * p); }
  function stateAt(t) {
    if (!T.seq.length) return { kind: "ambient", level: 0.5 + 0.15 * Math.sin(t * 0.21) + 0.08 * Math.sin(t * 0.53 + 1), p: 0, idx: -1 };
    var e = t - T.t0;
    if (e < 0) return { kind: "pre", level: 0, p: 0, idx: -1 };
    e -= Math.floor(e / T.cycle) * T.cycle;
    for (var i = 0; i < T.seq.length; i++) {
      var ph = T.seq[i];
      if (e < ph.dur || i === T.seq.length - 1) {
        var p = Math.min(1, e / ph.dur);
        return { kind: ph.kind, level: ph.from + (ph.to - ph.from) * ease(p), p: p, idx: i, dur: ph.dur };
      }
      e -= ph.dur;
    }
  }
  // Look-ahead scheduler: chimes and breath-bus ramps are placed on the audio clock ahead of time.
  function schedule() {
    if (!started || !audio.ctx || !T.seq.length) return;
    var now = audio.now(), n = T.seq.length;
    for (var guard = 0; guard < 64; guard++) {
      var c = Math.floor(sched.k / n), i = sched.k % n, start = T.t0 + c * T.cycle + T.offs[i], ph = T.seq[i], end = start + ph.dur;
      if (start > now + 1.5) break;
      if (end > now) {
        if (S.chime && ph.kind !== "pause" && start > now - 0.15 && start > sched.chimed + 0.01) {
          audio.chime(ph.kind, Math.max(start, now + 0.01));
          sched.chimed = start;
        }
        if (S.link) {
          var s0 = Math.max(start, now + 0.02), l0 = ph.from + (ph.to - ph.from) * ease((s0 - start) / ph.dur);
          if (end > s0) audio.breathRamp(s0, l0, end, ph.to);
        }
      }
      sched.k++;
    }
  }
  function resyncAudio() {
    if (!started) return;
    audio.breathReset(S.link && T.seq.length ? stateAt(clock()).level : null);
    // re-schedule from the current phase
    if (T.seq.length) {
      var e = Math.max(0, clock() - T.t0), n = T.seq.length, c = Math.floor(e / T.cycle), r = e - c * T.cycle, i = 0;
      while (i < n - 1 && r >= T.offs[i] + T.seq[i].dur) i++;
      sched.k = c * n + i;
      schedule();
    }
  }

  // ---- canvas + render loop -------------------------------------------------------------------------------------
  var canvas = $("scene"), ctx = canvas.getContext("2d"), scenes = {}, scene = null, W = 0, H = 0, fade = 1;
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = Math.max(1, Math.round(innerWidth * dpr)); H = Math.max(1, Math.round(innerHeight * dpr));
    canvas.width = W; canvas.height = H;
    for (var id in scenes) scenes[id].dirty = true;
  }
  function getScene(id) {
    var s = scenes[id];
    if (!s) { s = scenes[id] = new window.AmbientScenes[id](); s.dirty = true; }
    if (s.dirty) { s.resize(W, H); s.dirty = false; }
    return s;
  }

  var last = performance.now() / 1000, off = 0, offSet = false, lastIdx = -2;
  function visualTime(now) {
    if (started && audio.running()) {
      var target = audio.now() - now;
      if (!offSet) { off = target; offSet = true; } else off += (target - off) * 0.05;
      return now + off;
    }
    return started && audio.ctx ? audio.now() : now;
  }
  function frame() {
    var now = performance.now() / 1000, dt = Math.min(0.05, Math.max(0, now - last));
    last = now;
    var t = visualTime(now), st = stateAt(t);
    st.t = t;
    scene = getScene(S.scene);
    scene.frame(ctx, t, dt, st);
    if (fade > 0) {
      ctx.globalAlpha = Math.min(1, fade); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      fade -= dt * 1.3;
    }
    guide(st);
    schedule();
    requestAnimationFrame(frame);
  }

  // ---- phase text ---------------------------------------------------------------------------------------------
  var phaseEl = $("phase"), progEl = $("prog"), guideEl = $("guide");
  function guide(st) {
    var show = started && st.kind !== "ambient" && st.kind !== "pre";
    guideEl.classList.toggle("on", show);
    if (!show) { lastIdx = -2; return; }
    if (st.idx !== lastIdx) {
      var label = LABEL[st.kind];
      if (phaseEl.textContent !== label || st.kind === "in") {
        phaseEl.textContent = label;
        phaseEl.classList.remove("swap"); void phaseEl.offsetWidth; phaseEl.classList.add("swap");
      }
      lastIdx = st.idx;
    }
    progEl.style.transform = "scaleX(" + st.p.toFixed(4) + ")";
  }

  // ---- UI -----------------------------------------------------------------------------------------------------
  var body = document.body;
  function svg(inner) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + inner + "</svg>"; }

  function renderScenes() {
    $("scenes").innerHTML = SCENES.map(function (s) {
      return '<button type="button" role="radio" class="scene-btn" data-scene="' + s.id + '" aria-label="' + s.name + '" title="' + s.name + '">' + svg(s.icon) + "<span>" + s.name + "</span></button>";
    }).join("");
  }
  function renderModes() {
    $("modeList").innerHTML = MODES.map(function (m) {
      return '<button type="button" role="radio" class="mode-item" data-mode="' + m.id + '"><span class="mi-name">' + m.name +
        (m.tag ? ' <small>' + m.tag + "</small>" : "") + '</span><span class="mi-desc">' + m.desc + "</span></button>";
    }).join("");
    $("customBox").innerHTML = CUSTOM_FIELDS.map(function (f, i) {
      return '<div class="stepper"><span>' + f[0] + '</span><div><button type="button" data-step="' + i + '" data-d="-0.5" aria-label="' + f[0] + ' shorter">−</button><output id="cv' + i + '"></output><button type="button" data-step="' + i + '" data-d="0.5" aria-label="' + f[0] + ' longer">+</button></div></div>';
    }).join("");
  }
  function renderMix() {
    $("mixList").innerHTML = TRACKS.map(function (t) {
      return '<label class="mix-row"><span>' + t.name + '</span><input type="range" min="0" max="100" step="1" data-track="' + t.id + '" aria-label="' + t.name + ' volume"><output data-out="' + t.id + '"></output></label>';
    }).join("");
  }
  function renderPresets() {
    $("presetList").innerHTML = PRESETS.map(function (p) {
      return '<button type="button" class="preset" data-preset="' + p.id + '"><b>' + p.name + "</b><span>" + p.desc + "</span></button>";
    }).join("");
  }
  function fmt(v) { return (v % 1 ? v.toFixed(1) : String(v)) + "s"; }
  function sync() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-scene]"), function (b) { b.setAttribute("aria-checked", b.dataset.scene === S.scene); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-mode]"), function (b) { b.setAttribute("aria-checked", b.dataset.mode === S.mode); });
    var m = curMode();
    $("modeName").textContent = m.name;
    $("modeTag").textContent = m.id === "custom" ? S.custom.map(function (v) { return v % 1 ? v.toFixed(1) : v; }).join("-") : m.tag;
    $("customBox").hidden = m.id !== "custom";
    S.custom.forEach(function (v, i) { $("cv" + i).textContent = fmt(v); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-track]"), function (inp) {
      inp.value = S.vol[inp.dataset.track];
      inp.style.setProperty("--v", S.vol[inp.dataset.track] + "%");
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-out]"), function (o) { o.textContent = S.vol[o.dataset.out] + "%"; });
    $("linkBtn").setAttribute("aria-pressed", S.link);
    $("chimeBtn").setAttribute("aria-pressed", S.chime);
    $("muteBtn").setAttribute("aria-pressed", audio.muted);
    $("muteBtn").querySelector("span").textContent = audio.muted ? "Muted" : "Sound";
  }

  function setScene(id, fromUser) {
    if (id === S.scene) return;
    S.scene = id; fade = 0.9;
    if (!S.touched) { S.vol = mixFrom(byId(SCENES, id).mix); pushVolumes(); }
    sync(); save();
    if (fromUser) toast(byId(SCENES, id).name);
  }
  function setMode(id) {
    S.mode = id; resetTimeline(); sync(); save();
  }
  function pushVolumes() { TRACKS.forEach(function (t) { audio.setVolume(t.id, S.vol[t.id]); }); }

  // panels
  var openPanel = null;
  function openP(id) {
    closeP();
    openPanel = id; $(id).hidden = false;
    var btn = document.querySelector('[data-panel="' + id + '"]');
    if (btn) btn.setAttribute("aria-expanded", "true");
    wake();
  }
  function closeP() {
    if (!openPanel) return;
    $(openPanel).hidden = true;
    var btn = document.querySelector('[data-panel="' + openPanel + '"]');
    if (btn) btn.setAttribute("aria-expanded", "false");
    openPanel = null;
  }
  function toggleP(id) { if (openPanel === id) closeP(); else openP(id); }

  var toastT;
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg; el.hidden = false;
    el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2200);
  }

  // auto-hiding chrome
  var idleT;
  function wake() {
    body.classList.remove("idle");
    clearTimeout(idleT);
    idleT = setTimeout(function () {
      if (started && !openPanel && $("learn").hidden && !body.matches(".ui-hover")) body.classList.add("idle");
    }, 3800);
  }

  function shareUrl() {
    var base = location.origin + location.pathname;
    var q = "s=" + S.scene + "&m=" + S.mode;
    if (S.mode === "custom") q += "&t=" + S.custom.join("-");
    q += "&v=" + TRACKS.map(function (t) { return S.vol[t.id]; }).join(",") + "&l=" + (S.link ? 1 : 0) + "&c=" + (S.chime ? 1 : 0);
    return base + "?" + q;
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      ta.remove();
    });
  }
  function share() {
    var url = shareUrl(), m = curMode(), sc = byId(SCENES, S.scene);
    var text = "My calm recipe: " + sc.name + " · " + m.name + ". Breathe along with me:";
    var touch = matchMedia("(pointer: coarse)").matches;
    if (touch && navigator.share) {
      navigator.share({ title: "Ambient Breath", text: text, url: url }).catch(function () {});
      return;
    }
    copy(url).then(function () { toast("Recipe link copied"); }, function () { window.prompt("Copy this link:", url); });
  }

  function recipeSummary() {
    var m = curMode(), sc = byId(SCENES, S.scene);
    var mix = TRACKS.filter(function (t) { return S.vol[t.id] > 0; }).map(function (t) { return t.name + " " + S.vol[t.id] + "%"; });
    var mode = m.id === "custom" ? "Custom " + S.custom.join("-") : m.tag && m.name.indexOf(m.tag) < 0 ? m.name + " " + m.tag : m.name;
    return sc.name + " · " + mode + (mix.length ? " · " + mix.join(", ") : "") + (S.link ? " · sound breathes with you" : "");
  }

  // Full screen hides the browser's address bar and tabs (Fullscreen API; not offered by iPhone Safari,
  // where "Add to Home Screen" gives the same chrome-free view).
  var docEl = document.documentElement;
  var fsReq = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
  var fsExit = document.exitFullscreen || document.webkitExitFullscreen;
  function fsActive() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function enterFs() {
    if (!fsReq || fsActive() || matchMedia("(display-mode: standalone)").matches) return;
    try { var r = fsReq.call(docEl, { navigationUI: "hide" }); if (r && r.catch) r.catch(function () {}); } catch (e) {}
  }
  function toggleFs() {
    if (fsActive()) { try { var r = fsExit.call(document); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
    else enterFs();
  }
  function syncFs() { $("fsBtn").setAttribute("aria-pressed", fsActive()); $("fsBtn").querySelector("span").textContent = fsActive() ? "Exit full" : "Full screen"; }

  function begin() {
    if (started) return;
    enterFs();
    audio.muted = false;
    pushVolumes();
    audio.start();
    started = true; offSet = false;
    resetTimeline();
    $("start").classList.add("gone");
    setTimeout(function () { $("start").hidden = true; }, 900);
    if (window.FarlandStore) try { window.FarlandStore.played("ambient-breath"); } catch (e) {}
    wake();
  }

  function bind() {
    $("startBtn").addEventListener("click", begin);
    $("scenes").addEventListener("click", function (e) { var b = e.target.closest("[data-scene]"); if (b) setScene(b.dataset.scene, true); });
    $("modeBtn").addEventListener("click", function () { toggleP("modePop"); });
    $("modeList").addEventListener("click", function (e) {
      var b = e.target.closest("[data-mode]"); if (!b) return;
      setMode(b.dataset.mode);
      if (b.dataset.mode !== "custom") closeP();
    });
    $("customBox").addEventListener("click", function (e) {
      var b = e.target.closest("[data-step]"); if (!b) return;
      var i = +b.dataset.step, f = CUSTOM_FIELDS[i];
      S.custom[i] = Math.min(f[2], Math.max(f[1], S.custom[i] + Number(b.dataset.d)));
      setMode("custom");
    });
    $("mixBtn").addEventListener("click", function () { toggleP("mixPop"); });
    $("presetBtn").addEventListener("click", function () { toggleP("presetPop"); });
    $("mixList").addEventListener("input", function (e) {
      var inp = e.target.closest("[data-track]"); if (!inp) return;
      S.vol[inp.dataset.track] = +inp.value; S.touched = true;
      audio.setVolume(inp.dataset.track, +inp.value);
      inp.style.setProperty("--v", inp.value + "%");
      document.querySelector('[data-out="' + inp.dataset.track + '"]').textContent = inp.value + "%";
      save();
    });
    $("mixReset").addEventListener("click", function () {
      S.touched = false; S.vol = mixFrom(byId(SCENES, S.scene).mix); pushVolumes(); sync(); save();
      toast("Mix matched to " + byId(SCENES, S.scene).name);
    });
    $("presetList").addEventListener("click", function (e) {
      var b = e.target.closest("[data-preset]"); if (!b) return;
      var p = byId(PRESETS, b.dataset.preset);
      S.vol = mixFrom(p.mix); S.touched = false; S.link = p.link;
      if (S.scene !== p.scene) { S.scene = p.scene; fade = 0.9; }
      S.mode = p.mode; resetTimeline(); pushVolumes(); resyncAudio(); sync(); save(); closeP();
      toast(p.name);
    });
    $("linkBtn").addEventListener("click", function () {
      S.link = !S.link; resyncAudio(); sync(); save();
      toast(S.link ? "Sound now breathes with you" : "Steady volume");
    });
    $("chimeBtn").addEventListener("click", function () {
      S.chime = !S.chime; sync(); save();
      toast(S.chime ? "Chime on: follow with eyes closed" : "Chime off");
      if (S.chime && started) audio.chime("hold", audio.now() + 0.05);
    });
    $("muteBtn").addEventListener("click", function () { audio.setMuted(!audio.muted); sync(); });
    if (fsReq && !matchMedia("(display-mode: standalone)").matches) {
      $("fsBtn").hidden = false;
      $("fsBtn").addEventListener("click", toggleFs);
      document.addEventListener("fullscreenchange", syncFs);
      document.addEventListener("webkitfullscreenchange", syncFs);
    }
    $("shareBtn").addEventListener("click", share);
    $("learnBtn").addEventListener("click", function () { closeP(); $("learn").hidden = false; $("learnClose").focus(); });
    $("startLearn").addEventListener("click", function () { $("learn").hidden = false; $("learnClose").focus(); });
    $("learnClose").addEventListener("click", function () { $("learn").hidden = true; wake(); });
    $("learn").addEventListener("click", function (e) { if (e.target === $("learn")) { $("learn").hidden = true; wake(); } });
    canvas.addEventListener("click", function () { closeP(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { if (!$("learn").hidden) $("learn").hidden = true; else closeP(); }
    });
    ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"].forEach(function (ev) {
      window.addEventListener(ev, function () { wake(); audio.resume(); }, { passive: true });
    });
    Array.prototype.forEach.call(document.querySelectorAll(".ui"), function (el) {
      el.addEventListener("pointerenter", function () { body.classList.add("ui-hover"); });
      el.addEventListener("pointerleave", function () { body.classList.remove("ui-hover"); });
    });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) { audio.resume(); last = performance.now() / 1000; } });
  }

  // ---- boot ------------------------------------------------------------------------------------------------------
  load();
  renderScenes(); renderModes(); renderMix(); renderPresets();
  sync(); bind(); resize(); resetTimeline();
  if (fromLink) {
    $("startTitle").textContent = "A calm recipe was shared with you";
    $("startRecipe").textContent = recipeSummary();
    $("startRecipe").hidden = false;
    $("startBtn").textContent = "Tap to start";
  }
  requestAnimationFrame(frame);

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {}); });
  }
})();
