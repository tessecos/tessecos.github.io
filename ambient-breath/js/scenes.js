/* Ambient Breath scenes. Each scene draws one full-screen frame from the breath state:
   st = { kind: "in" | "in2" | "pause" | "hold" | "out" | "ambient", level: 0..1 (lungs empty..full), p: phase progress }.
   In "ambient" the level drifts slowly and the scene runs as a calm living wallpaper. */
(function () {
  "use strict";
  var TAU = Math.PI * 2;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mk(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function approach(cur, target, rate, dt) { return cur + (target - cur) * (1 - Math.exp(-rate * dt)); }
  function softDot(size, stops) {
    var c = mk(size, size), x = c.getContext("2d"), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    return c;
  }
  function stars(x, W, H, n, maxY, k) {
    for (var i = 0; i < n; i++) {
      var sx = Math.random() * W, sy = Math.pow(Math.random(), 1.3) * maxY, a = 0.15 + Math.pow(Math.random(), 3) * 0.75;
      x.fillStyle = "rgba(230,236,255," + a.toFixed(3) + ")";
      x.beginPath(); x.arc(sx, sy, (0.4 + Math.random() * 0.9) * k, 0, TAU); x.fill();
    }
  }
  function twinklers(n, W, maxY) {
    var a = [];
    for (var i = 0; i < n; i++) a.push({ x: Math.random() * W, y: Math.pow(Math.random(), 1.3) * maxY, s: rnd(0.6, 1.4), ph: rnd(0, TAU), sp: rnd(0.6, 2.2) });
    return a;
  }
  function drawTwinklers(ctx, list, t, k, alpha) {
    ctx.fillStyle = "#eef2ff";
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      ctx.globalAlpha = alpha * (0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * s.sp + s.ph), 3));
      ctx.fillRect(s.x, s.y, s.s * k * 1.4, s.s * k * 1.4);
    }
    ctx.globalAlpha = 1;
  }

  // ===== 1. Campfire ==============================================================================================
  function Campfire() { this.parts = []; this.sparks = []; this.acc = 0; this.sacc = 0; this.heat = 0.5; this.sparkMul = 1; }
  Campfire.prototype.resize = function (W, H) {
    this.W = W; this.H = H; var S = this.S = Math.min(W, H * 1.15); this.k = S / 700;
    this.cx = W / 2; this.by = H * 0.74;
    // flame sprites along a heat ramp (cool ember red -> white-gold core)
    var ramp = [[0, [110, 22, 8]], [0.25, [205, 62, 16]], [0.5, [255, 128, 34]], [0.75, [255, 196, 86]], [1, [255, 244, 205]]];
    this.sprites = [];
    for (var i = 0; i < 24; i++) {
      var h = i / 23, j = 0;
      while (j < ramp.length - 2 && h > ramp[j + 1][0]) j++;
      var a = ramp[j], b = ramp[j + 1], u = (h - a[0]) / (b[0] - a[0]);
      var col = [0, 1, 2].map(function (q) { return Math.round(a[1][q] + (b[1][q] - a[1][q]) * u); }).join(",");
      this.sprites.push(softDot(64, [[0, "rgba(" + col + ",1)"], [0.4, "rgba(" + col + ",0.55)"], [1, "rgba(" + col + ",0)"]]));
    }
    // backdrop and logs
    var bg = this.bg = mk(W, H), x = bg.getContext("2d");
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#050307"); g.addColorStop(0.6, "#0d0706"); g.addColorStop(1, "#140a06");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // stone hearth hint: a darker arch behind the fire
    x.fillStyle = "rgba(0,0,0,0.35)";
    x.beginPath(); x.ellipse(this.cx, this.by + S * 0.05, S * 0.62, S * 0.62, 0, Math.PI, TAU); x.fill();
    var gr = x.createRadialGradient(this.cx, this.by + S * 0.06, 0, this.cx, this.by + S * 0.06, S * 0.7);
    gr.addColorStop(0, "rgba(40,18,8,0.9)"); gr.addColorStop(1, "rgba(20,10,6,0)");
    x.fillStyle = gr; x.beginPath(); x.ellipse(this.cx, this.by + S * 0.07, S * 0.7, S * 0.16, 0, 0, TAU); x.fill();
    var logs = this.logs = mk(W, H), lx = logs.getContext("2d");
    var self = this;
    function log(ang, len, th, dy) {
      lx.save(); lx.translate(self.cx, self.by + dy); lx.rotate(ang);
      var lg = lx.createLinearGradient(0, -th / 2, 0, th / 2);
      lg.addColorStop(0, "#3a2418"); lg.addColorStop(0.5, "#1c110b"); lg.addColorStop(1, "#0a0604");
      lx.fillStyle = lg;
      lx.beginPath(); lx.roundRect ? lx.roundRect(-len / 2, -th / 2, len, th, th / 2) : lx.rect(-len / 2, -th / 2, len, th); lx.fill();
      lx.strokeStyle = "rgba(255,120,40,0.35)"; lx.lineWidth = Math.max(1, self.k * 1.4);
      for (var c = 0; c < 4; c++) {
        var cx0 = rnd(-len * 0.3, len * 0.3);
        lx.beginPath(); lx.moveTo(cx0, -th * 0.15); lx.lineTo(cx0 + rnd(-th, th) * 0.6, th * 0.2); lx.stroke();
      }
      lx.fillStyle = "#2a1a10"; lx.beginPath(); lx.ellipse(len / 2, 0, th * 0.18, th / 2, 0, 0, TAU); lx.fill();
      lx.fillStyle = "#5a3820"; lx.beginPath(); lx.ellipse(len / 2, 0, th * 0.1, th * 0.33, 0, 0, TAU); lx.fill();
      lx.restore();
    }
    log(-0.28, S * 0.46, S * 0.07, S * 0.01);
    log(0.3, S * 0.44, S * 0.065, S * 0.02);
    log(0.02, S * 0.38, S * 0.06, S * 0.045);
    // stones
    for (var s = 0; s < 9; s++) {
      var a2 = Math.PI * (0.05 + 0.9 * s / 8), rx = this.cx + Math.cos(a2) * S * 0.3, ry = this.by + S * 0.07 + Math.sin(a2) * S * 0.05;
      var sg = lx.createLinearGradient(rx, ry - S * 0.04, rx, ry + S * 0.04);
      sg.addColorStop(0, "#3b2a22"); sg.addColorStop(1, "#0b0807");
      lx.fillStyle = sg; lx.beginPath(); lx.ellipse(rx, ry, S * rnd(0.032, 0.045), S * rnd(0.02, 0.028), rnd(-0.3, 0.3), 0, TAU); lx.fill();
    }
    this.glowDot = softDot(256, [[0, "rgba(255,170,80,1)"], [0.35, "rgba(230,100,30,0.45)"], [1, "rgba(120,40,10,0)"]]);
  };
  Campfire.prototype.frame = function (ctx, t, dt, st) {
    var W = this.W, H = this.H, S = this.S, k = this.k, cx = this.cx, by = this.by, i, p;
    var lvl = st.level;
    this.heat = approach(this.heat, lvl, 4, dt);
    var h = this.heat, flick = 0.92 + 0.05 * Math.sin(t * 7.3) + 0.03 * Math.sin(t * 13.1);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.drawImage(this.bg, 0, 0);
    // room glow: expands on the inhale, contracts on the exhale
    ctx.globalCompositeOperation = "lighter";
    var R = S * (0.75 + 0.55 * h) * flick;
    ctx.globalAlpha = 0.28 + 0.3 * h;
    ctx.drawImage(this.glowDot, cx - R, by - S * 0.18 - R, R * 2, R * 2);
    ctx.globalAlpha = 0.25 + 0.2 * h;
    ctx.drawImage(this.glowDot, cx - R * 1.4, by - R * 0.25, R * 2.8, R * 0.5);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(this.logs, 0, 0);
    // flame particles
    var rate = 115 * (0.75 + 0.65 * h);
    this.acc += rate * dt;
    while (this.acc > 1) {
      this.acc -= 1;
      var spread = S * 0.15 * (0.85 + 0.3 * h);
      this.parts.push({
        x: cx + (Math.random() - 0.5) * spread, y: by - S * 0.02, age: 0,
        vy: -S * (0.26 + 0.46 * h) * rnd(0.7, 1.2), life: rnd(0.5, 1.0) * (0.8 + 0.5 * h),
        size: S * rnd(0.045, 0.075) * (0.85 + 0.35 * h), heat: rnd(0.72, 0.98), seed: Math.random() * 10
      });
    }
    ctx.globalCompositeOperation = "lighter";
    var shift = (1 - h) * 0.2, keep = [];
    for (i = 0; i < this.parts.length; i++) {
      p = this.parts[i];
      p.age += dt / p.life;
      if (p.age >= 1) continue;
      keep.push(p);
      p.y += p.vy * dt;
      p.x += (cx - p.x) * dt * 2.2 * p.age + Math.sin(t * 4.5 + p.seed + p.y * 0.01 / k) * S * 0.05 * dt;
      var r = p.size * Math.pow(1 - p.age, 0.55), heat = clamp(p.heat * (1 - p.age * 1.05) - shift, 0, 1);
      ctx.globalAlpha = Math.min(1, p.age / 0.08) * Math.pow(1 - p.age, 0.6) * 0.36;
      ctx.drawImage(this.sprites[Math.round(heat * 23)], p.x - r, p.y - r * 1.35, r * 2, r * 2.7);
    }
    this.parts = keep;
    // embers under the logs
    ctx.globalAlpha = 0.35 + 0.35 * h + 0.1 * Math.sin(t * 2.1);
    ctx.drawImage(this.sprites[8], cx - S * 0.2, by - S * 0.02, S * 0.4, S * 0.09);
    // sparks: speed up on the inhale, hang and shimmer while holding, drift on the exhale
    var kind = st.kind, srate = 1.4, mul = 1;
    if (kind === "in" || kind === "in2") { srate = 8; mul = 1.8; }
    else if (kind === "pause") { srate = 3; mul = 1.2; }
    else if (kind === "hold") { srate = 0.5; mul = 0.1; }
    else if (kind === "out") { srate = 1.1; mul = 0.75; }
    this.sparkMul = approach(this.sparkMul, mul, 3, dt);
    this.sacc += srate * dt * (Math.random() < 0.5 ? 0.6 : 1.4);
    while (this.sacc > 1) {
      this.sacc -= 1;
      this.sparks.push({ x: cx + rnd(-1, 1) * S * 0.07, y: by - S * rnd(0.1, 0.22), vx: rnd(-1, 1) * S * 0.04, vy: -S * rnd(0.14, 0.32), age: 0, life: rnd(2, 4.2), sz: rnd(1, 2.3) * k, seed: rnd(0, 50) });
    }
    var hold = kind === "hold", sk = [];
    for (i = 0; i < this.sparks.length; i++) {
      p = this.sparks[i];
      var m = this.sparkMul;
      p.age += dt / p.life * (0.3 + 0.7 * Math.min(1, m));
      if (p.age >= 1 || p.y < -10) continue;
      sk.push(p);
      p.x += (p.vx + Math.sin(t * 1.7 + p.seed) * S * 0.05) * dt * m;
      p.y += p.vy * dt * m;
      var tw = hold ? 0.55 + 0.45 * Math.sin(t * 8 + p.seed * 3) : 1;
      ctx.globalAlpha = (1 - p.age) * tw;
      ctx.fillStyle = p.age < 0.4 ? "#ffd89a" : "#ff9a48";
      ctx.fillRect(p.x, p.y, p.sz, p.sz);
    }
    this.sparks = sk;
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  };

  // ===== 2. Rainy Window ===========================================================================================
  function RainWindow() { this.fog = 0.6; this.speed = 1; }
  RainWindow.prototype.resize = function (W, H) {
    this.W = W; this.H = H; var S = Math.min(W, H); this.k = S / 700; var k = this.k;
    // the night outside: warm bokeh behind the glass
    var bw = Math.round(W / 2), bh = Math.round(H / 2), bg = this.bg = mk(bw, bh), x = bg.getContext("2d");
    var g = x.createLinearGradient(0, 0, 0, bh);
    g.addColorStop(0, "#080b16"); g.addColorStop(0.55, "#121426"); g.addColorStop(1, "#1b1418");
    x.fillStyle = g; x.fillRect(0, 0, bw, bh);
    var pal = ["255,186,96", "255,214,160", "255,150,70", "255,214,160", "255,120,90", "120,200,230", "255,186,96", "150,230,170"];
    x.globalCompositeOperation = "lighter";
    for (var i = 0; i < 90; i++) {
      var bx = Math.random() * bw, by = bh * (0.2 + 0.75 * Math.pow(Math.random(), 0.8)), r = Math.min(bw, bh) * rnd(0.012, 0.07);
      var col = pal[Math.floor(Math.random() * pal.length)], a = rnd(0.12, 0.45);
      var rg = x.createRadialGradient(bx, by, 0, bx, by, r);
      rg.addColorStop(0, "rgba(" + col + "," + a + ")"); rg.addColorStop(0.75, "rgba(" + col + "," + (a * 0.7) + ")"); rg.addColorStop(1, "rgba(" + col + ",0)");
      x.fillStyle = rg; x.beginPath(); x.arc(bx, by, r, 0, TAU); x.fill();
    }
    for (i = 0; i < 6; i++) {
      var gx = Math.random() * bw, gy = bh * rnd(0.4, 0.9), gr = Math.min(bw, bh) * rnd(0.2, 0.45);
      var glow = x.createRadialGradient(gx, gy, 0, gx, gy, gr);
      glow.addColorStop(0, "rgba(255,170,90,0.12)"); glow.addColorStop(1, "rgba(255,170,90,0)");
      x.fillStyle = glow; x.fillRect(0, 0, bw, bh);
    }
    // a very soft copy for the fog (down-scale then up-scale = cheap blur that works in every browser)
    var tiny = mk(bw / 16, bh / 16); tiny.getContext("2d").drawImage(bg, 0, 0, tiny.width, tiny.height);
    this.fw = Math.round(W / 4); this.fh = Math.round(H / 4);
    var soft = this.soft = mk(this.fw, this.fh), sx = soft.getContext("2d");
    sx.imageSmoothingQuality = "high"; sx.drawImage(tiny, 0, 0, this.fw, this.fh);
    sx.fillStyle = "rgba(232,226,218,0.68)"; sx.fillRect(0, 0, this.fw, this.fh);
    this.fogC = mk(this.fw, this.fh);
    // a constant thin mist around the edges of the pane
    var mist = this.mist = mk(this.fw, this.fh), mx = mist.getContext("2d");
    var mg = mx.createRadialGradient(this.fw / 2, this.fh / 2, Math.min(this.fw, this.fh) * 0.3, this.fw / 2, this.fh / 2, Math.hypot(this.fw, this.fh) * 0.55);
    mg.addColorStop(0, "rgba(220,224,232,0)"); mg.addColorStop(1, "rgba(220,224,232,0.2)");
    mx.fillStyle = mg; mx.fillRect(0, 0, this.fw, this.fh);
    // droplets that sit on the glass
    var dc = this.drops = mk(W, H), dx = dc.getContext("2d");
    for (i = 0; i < 700; i++) {
      var px = Math.random() * W, py = Math.random() * H, pr = (0.6 + Math.pow(Math.random(), 3) * 3.2) * k * 1.4;
      dx.fillStyle = "rgba(0,0,0,0.22)"; dx.beginPath(); dx.arc(px, py + pr * 0.3, pr, 0, TAU); dx.fill();
      dx.fillStyle = "rgba(210,220,235,0.13)"; dx.beginPath(); dx.arc(px, py, pr, 0, TAU); dx.fill();
      dx.fillStyle = "rgba(255,240,220,0.45)"; dx.beginPath(); dx.arc(px - pr * 0.3, py - pr * 0.35, pr * 0.32, 0, TAU); dx.fill();
    }
    this.dropSprite = softDot(48, [[0, "rgba(255,245,230,0.10)"], [0.65, "rgba(220,230,245,0.18)"], [0.86, "rgba(255,255,255,0.34)"], [1, "rgba(255,255,255,0)"]]);
    this.sliders = [];
    for (i = 0; i < 16; i++) this.sliders.push(this.newSlider(true));
    this.streaks = [];
    for (i = 0; i < 110; i++) this.streaks.push({ x: Math.random() * W, y: Math.random() * H, len: rnd(20, 60) * k, v: rnd(500, 900) * k });
    var vg = this.vig = mk(this.fw, this.fh), vx = vg.getContext("2d");
    var vgr = vx.createRadialGradient(this.fw / 2, this.fh / 2, Math.min(this.fw, this.fh) * 0.35, this.fw / 2, this.fh / 2, Math.hypot(this.fw, this.fh) * 0.6);
    vgr.addColorStop(0, "rgba(0,0,0,0)"); vgr.addColorStop(1, "rgba(0,0,0,0.55)");
    vx.fillStyle = vgr; vx.fillRect(0, 0, this.fw, this.fh);
  };
  RainWindow.prototype.newSlider = function (anywhere) {
    var k = this.k;
    return { x: Math.random() * this.W, y: anywhere ? Math.random() * this.H : -10 * k - Math.random() * this.H * 0.3, r: rnd(2.5, 6) * k * 1.4, v: 0, stuck: rnd(0, 3), trail: [], wob: rnd(0, 10) };
  };
  RainWindow.prototype.frame = function (ctx, t, dt, st) {
    var W = this.W, H = this.H, k = this.k, i, s;
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.drawImage(this.bg, 0, 0, W, H);
    // rain falling outside, softly
    ctx.strokeStyle = "rgba(170,190,220,0.09)"; ctx.lineWidth = Math.max(1, k);
    ctx.beginPath();
    for (i = 0; i < this.streaks.length; i++) {
      s = this.streaks[i]; s.y += s.v * dt;
      if (s.y > H) { s.y = -s.len; s.x = Math.random() * W; }
      ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.len * 0.12, s.y + s.len);
    }
    ctx.stroke();
    // fog: clears from the edges toward the centre while inhaling, condenses from the centre while exhaling
    var target = st.kind === "ambient" ? 0 : 1 - st.level;
    this.fog = approach(this.fog, target, 5, dt);
    var fw = this.fw, fh = this.fh;
    if (this.fog > 0.01) {
      var fx = this.fogC.getContext("2d"), R = this.fog * Math.hypot(fw, fh) * 0.62;
      fx.globalCompositeOperation = "source-over"; fx.clearRect(0, 0, fw, fh);
      fx.drawImage(this.soft, 0, 0);
      fx.globalCompositeOperation = "destination-in";
      var mg = fx.createRadialGradient(fw / 2, fh / 2, 0, fw / 2, fh / 2, Math.max(1, R));
      mg.addColorStop(0, "rgba(0,0,0,0.97)"); mg.addColorStop(0.55, "rgba(0,0,0,0.9)"); mg.addColorStop(1, "rgba(0,0,0,0)");
      fx.fillStyle = mg; fx.fillRect(0, 0, fw, fh);
      ctx.globalAlpha = 0.8 + 0.2 * this.fog;
      ctx.drawImage(this.fogC, 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(this.mist, 0, 0, W, H);
    ctx.drawImage(this.drops, 0, 0);
    // drops sliding down the pane, stick-slip, leaving faint trails
    var sm = st.kind === "hold" ? 0.4 : st.kind === "ambient" ? 1 : 0.8;
    this.speed = approach(this.speed, sm, 2, dt);
    ctx.lineCap = "round";
    for (i = 0; i < this.sliders.length; i++) {
      s = this.sliders[i];
      if (s.stuck > 0) { s.stuck -= dt * this.speed; s.v = 0; }
      else {
        s.v = Math.min(s.v + 420 * k * dt, (120 + 40 * s.r / k) * k) ;
        s.y += s.v * dt * this.speed;
        s.x += Math.sin(t * 2 + s.wob + s.y * 0.02 / k) * 6 * k * dt;
        if (Math.random() < dt * 0.5) s.stuck = rnd(0.2, 2.2);
        var last = s.trail[s.trail.length - 1];
        if (!last || s.y - last.y > 5 * k) { s.trail.push({ x: s.x, y: s.y }); if (s.trail.length > 70) s.trail.shift(); }
      }
      if (s.y - s.r > H + 200 * k) { this.sliders[i] = this.newSlider(false); continue; }
      if (s.trail.length > 1) {
        ctx.strokeStyle = "rgba(225,232,242,0.07)"; ctx.lineWidth = s.r * 0.75;
        ctx.beginPath(); ctx.moveTo(s.trail[0].x, s.trail[0].y);
        for (var j = 1; j < s.trail.length; j++) ctx.lineTo(s.trail[j].x, s.trail[j].y);
        ctx.lineTo(s.x, s.y); ctx.stroke();
      }
      ctx.drawImage(this.dropSprite, s.x - s.r, s.y - s.r * 1.15, s.r * 2, s.r * 2.3);
      ctx.fillStyle = "rgba(255,245,230,0.5)";
      ctx.beginPath(); ctx.arc(s.x - s.r * 0.3, s.y - s.r * 0.4, s.r * 0.25, 0, TAU); ctx.fill();
    }
    ctx.drawImage(this.vig, 0, 0, W, H);
  };

  // ===== 3. Aurora =================================================================================================
  function Aurora() { this.ph = 0; this.speed = 0.15; }
  function strip(stops) {
    var c = mk(2, 256), x = c.getContext("2d"), g = x.createLinearGradient(0, 256, 0, 0);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    x.fillStyle = g; x.fillRect(0, 0, 2, 256);
    return c;
  }
  Aurora.prototype.resize = function (W, H) {
    this.W = W; this.H = H; var S = Math.min(W, H); this.k = S / 700;
    var bg = this.bg = mk(W, H), x = bg.getContext("2d");
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#01030a"); g.addColorStop(0.5, "#03101f"); g.addColorStop(0.78, "#071a26"); g.addColorStop(1, "#020509");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    stars(x, W, H, Math.round(W * H / 3500), H * 0.8, this.k * 1.3);
    this.tw = twinklers(40, W, H * 0.7);
    // mountains and a pine line in front
    var fg = this.fg = mk(W, H), f = fg.getContext("2d");
    function ridge(base, amp, col, rough) {
      f.fillStyle = col; f.beginPath(); f.moveTo(0, H);
      var a1 = rnd(0, 6), a2 = rnd(0, 6);
      for (var px = 0; px <= W + 8; px += 8) {
        var u = px / W, y = base - amp * (0.55 * Math.sin(u * 3.1 + a1) + 0.3 * Math.sin(u * 7.7 + a2) + 0.15 * Math.sin(u * 19 + a1)) - (rough ? Math.random() * rough : 0);
        f.lineTo(px, y);
      }
      f.lineTo(W, H); f.closePath(); f.fill();
    }
    ridge(H * 0.8, H * 0.09, "#06101a", 0);
    ridge(H * 0.86, H * 0.05, "#03080e", 0);
    f.fillStyle = "#010306";
    for (var px = -10; px < W + 10; px += rnd(5, 14) * this.k) {
      var th = rnd(18, 55) * this.k, tb = H * 0.9 + Math.sin(px / W * 5) * H * 0.012;
      f.beginPath(); f.moveTo(px - th * 0.22, tb); f.lineTo(px, tb - th); f.lineTo(px + th * 0.22, tb); f.fill();
    }
    f.fillRect(0, H * 0.9, W, H * 0.1);
    this.vivid = [
      strip([[0, "rgba(90,255,170,0)"], [0.05, "rgba(120,255,180,0.95)"], [0.3, "rgba(60,230,160,0.6)"], [0.65, "rgba(90,140,230,0.25)"], [1, "rgba(170,80,220,0)"]]),
      strip([[0, "rgba(80,240,200,0)"], [0.06, "rgba(100,250,210,0.85)"], [0.4, "rgba(60,200,190,0.45)"], [0.8, "rgba(120,90,230,0.18)"], [1, "rgba(160,80,220,0)"]]),
      strip([[0, "rgba(220,90,200,0)"], [0.08, "rgba(150,255,190,0.7)"], [0.35, "rgba(170,110,240,0.45)"], [1, "rgba(230,90,190,0)"]])
    ];
    this.dim = [
      strip([[0, "rgba(90,160,140,0)"], [0.06, "rgba(110,190,160,0.6)"], [0.4, "rgba(80,150,140,0.3)"], [1, "rgba(80,90,140,0)"]]),
      strip([[0, "rgba(90,160,160,0)"], [0.06, "rgba(110,180,170,0.5)"], [0.5, "rgba(80,130,150,0.22)"], [1, "rgba(80,90,140,0)"]]),
      strip([[0, "rgba(140,110,170,0)"], [0.08, "rgba(140,170,160,0.45)"], [0.5, "rgba(120,100,160,0.22)"], [1, "rgba(120,90,150,0)"]])
    ];
    this.bands = [
      { yb: 0.5, amp: 0.07, k1: 2.2, k2: 5.3, ph: rnd(0, 6), h: 0.34, a: 0.6 },
      { yb: 0.42, amp: 0.06, k1: 1.6, k2: 4.1, ph: rnd(0, 6), h: 0.26, a: 0.45 },
      { yb: 0.58, amp: 0.05, k1: 2.9, k2: 6.7, ph: rnd(0, 6), h: 0.2, a: 0.35 }
    ];
    this.glow = softDot(256, [[0, "rgba(60,210,150,0.5)"], [1, "rgba(60,210,150,0)"]]);
  };
  Aurora.prototype.frame = function (ctx, t, dt, st) {
    var W = this.W, H = this.H, lvl = st.level, kind = st.kind;
    var sp = kind === "hold" ? 0.5 : kind === "out" ? 0.16 : kind === "ambient" ? 0.1 : 0.24;
    this.speed = approach(this.speed, sp, 1.5, dt);
    this.ph += this.speed * dt;
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.drawImage(this.bg, 0, 0);
    drawTwinklers(ctx, this.tw, t, this.k, 0.9);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.12 + 0.3 * lvl;
    ctx.drawImage(this.glow, -W * 0.2, -H * 0.1, W * 1.4, H * 0.95);
    var heightScale = 0.4 + 0.8 * lvl, bright = 0.4 + 0.9 * lvl, sink = (1 - lvl) * 0.06 * H;
    var step = Math.max(2, Math.round(W / 300)), ph = this.ph;
    // while holding, a slow silky ripple travels along the top of the curtains
    var silk = kind === "hold" ? 1 : 0;
    this.silk = approach(this.silk || 0, silk, 1.2, dt);
    for (var b = 0; b < this.bands.length; b++) {
      var B = this.bands[b], viv = this.vivid[b], dim = this.dim[b];
      for (var x = 0; x < W; x += step) {
        var u = x / W;
        var base = H * (B.yb + B.amp * Math.sin(u * B.k1 * 3.1 + B.ph + ph) + 0.03 * Math.sin(u * B.k2 * 3.1 - ph * 1.3 + B.ph)) + sink;
        var ray = 0.55 + 0.45 * Math.sin(u * 41 + ph * 2.3 + B.ph) * Math.sin(u * 13 - ph * 0.8);
        var env = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(u * 5.2 + B.ph + ph * 0.35), 1.5);
        var h = H * B.h * heightScale * (0.6 + 0.4 * ray) * (0.65 + 0.35 * env) * (1 + 0.12 * this.silk * Math.sin(u * 9 - t * 0.9));
        var a = bright * B.a * (0.4 + 0.6 * ray) * env;
        var top = base - h;
        ctx.globalAlpha = a * (0.3 + 0.7 * lvl);
        ctx.drawImage(viv, x, top, step + 0.6, h * 1.05);
        ctx.globalAlpha = a * (1 - lvl) * 0.7;
        ctx.drawImage(dim, x, top, step + 0.6, h * 1.05);
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(this.fg, 0, 0);
  };

  // ===== 4. Moonlit Lake ===========================================================================================
  function Lake() { this.wave = 1; this.rip = null; this.lastKind = ""; }
  Lake.prototype.resize = function (W, H) {
    this.W = W; this.H = H; var S = this.S = Math.min(W, H); var k = this.k = S / 700;
    var hy = this.hy = Math.round(H * 0.56);
    this.mx = W * 0.5; this.my = H * 0.2; this.mr = S * 0.045;
    var bg = this.bg = mk(W, H), x = bg.getContext("2d");
    var g = x.createLinearGradient(0, 0, 0, hy);
    g.addColorStop(0, "#02040c"); g.addColorStop(0.7, "#071330"); g.addColorStop(1, "#0d1d3c");
    x.fillStyle = g; x.fillRect(0, 0, W, hy);
    stars(x, W, hy, Math.round(W * hy / 2600), hy * 0.9, k * 1.2);
    // moon with a halo
    var halo = x.createRadialGradient(this.mx, this.my, this.mr, this.mx, this.my, S * 0.42);
    halo.addColorStop(0, "rgba(200,215,255,0.28)"); halo.addColorStop(1, "rgba(200,215,255,0)");
    x.fillStyle = halo; x.fillRect(0, 0, W, hy);
    var mg = x.createRadialGradient(this.mx - this.mr * 0.3, this.my - this.mr * 0.3, 0, this.mx, this.my, this.mr);
    mg.addColorStop(0, "#fbfbf2"); mg.addColorStop(1, "#d9dcd4");
    x.fillStyle = mg; x.beginPath(); x.arc(this.mx, this.my, this.mr, 0, TAU); x.fill();
    x.fillStyle = "rgba(160,165,170,0.25)";
    [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.17], [-0.05, 0.4, 0.12], [0.35, -0.35, 0.1]].forEach(function (c) {
      x.beginPath(); x.arc(this.mx + c[0] * this.mr, this.my + c[1] * this.mr, c[2] * this.mr, 0, TAU); x.fill();
    }, this);
    // water
    var wg = x.createLinearGradient(0, hy, 0, H);
    wg.addColorStop(0, "#0b1a36"); wg.addColorStop(0.35, "#061029"); wg.addColorStop(1, "#02050d");
    x.fillStyle = wg; x.fillRect(0, hy, W, H - hy);
    // far shore: low hills and a tree line, with a faint mirrored band
    x.fillStyle = "#030712";
    x.beginPath(); x.moveTo(0, hy);
    var a1 = rnd(0, 6);
    for (var px = 0; px <= W + 6; px += 6) {
      var u = px / W, hill = H * (0.035 * Math.max(0, Math.sin(u * 4.2 + a1)) + 0.012 * Math.sin(u * 17 + a1));
      var tree = Math.random() < 0.5 ? rnd(2, 9) * k : rnd(0, 3) * k;
      x.lineTo(px, hy - 4 * k - hill - tree);
    }
    x.lineTo(W, hy); x.closePath(); x.fill();
    x.fillStyle = "rgba(3,7,18,0.6)"; x.fillRect(0, hy, W, 6 * k);
    this.tw = twinklers(30, W, hy * 0.85);
    // reflection rows, denser near the horizon (perspective)
    this.rows = [];
    for (var y = hy + 3 * k; y < H; ) {
      var d = (y - hy) / (H - hy), dy = (1.6 + 9 * d) * k;
      this.rows.push({ y: y, d: d, h: dy, seed: Math.random(), n: 1 + Math.floor(Math.random() * 3) });
      y += dy;
    }
    this.sparkles = [];
    for (var s = 0; s < 70; s++) this.sparkles.push({ x: Math.random() * W, y: hy + Math.pow(Math.random(), 1.6) * (H - hy), ph: rnd(0, TAU), sp: rnd(0.5, 1.6) });
    var gl = this.glint = mk(64, 16), gx = gl.getContext("2d");
    gx.scale(1, 0.25);
    var gg = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gg.addColorStop(0, "rgba(236,242,255,1)"); gg.addColorStop(0.45, "rgba(220,230,255,0.6)"); gg.addColorStop(1, "rgba(210,222,255,0)");
    gx.fillStyle = gg; gx.fillRect(0, 0, 64, 64);
    this.moonRef = softDot(128, [[0, "rgba(235,240,255,0.9)"], [0.5, "rgba(210,222,255,0.35)"], [1, "rgba(200,215,255,0)"]]);
  };
  Lake.prototype.frame = function (ctx, t, dt, st) {
    var W = this.W, H = this.H, S = this.S, k = this.k, hy = this.hy, mx = this.mx, lvl = st.level, kind = st.kind;
    var calm = kind === "hold" ? 0.12 : kind === "ambient" ? 1 : kind === "out" ? 0.55 : 0.7;
    this.wave = approach(this.wave, calm, 1.6, dt);
    if (kind === "out" && this.lastKind !== "out") this.rip = { t: 0, dur: Math.max(3, (st.dur || 6) * 1.25) };
    this.lastKind = kind;
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.drawImage(this.bg, 0, 0);
    drawTwinklers(ctx, this.tw, t, k, 0.8);
    ctx.save(); ctx.beginPath(); ctx.rect(0, hy, W, H - hy); ctx.clip();
    ctx.globalCompositeOperation = "lighter";
    // calm water mirrors the moon itself
    var mirror = clamp(1 - this.wave, 0, 1) * (0.35 + 0.4 * lvl);
    if (mirror > 0.02) {
      var ry = 2 * hy - this.my, rr = this.mr * 2.2;
      ctx.globalAlpha = mirror;
      ctx.drawImage(this.moonRef, mx - rr, ry - rr * 0.6, rr * 2, rr * 1.2);
    }
    // ripple ring opened by the exhale
    var rip = this.rip, R = 0, ramp = 0, cy = hy + (H - hy) * 0.42;
    if (rip) {
      rip.t += dt;
      var pr = rip.t / rip.dur;
      if (pr >= 1.6) this.rip = rip = null;
      else {
        R = S * 1.3 * (1 - Math.pow(1 - Math.min(1, pr / 1.6), 2));
        ramp = Math.sin(Math.PI * Math.min(1, pr / 1.6));
        ctx.globalAlpha = 0.16 * ramp;
        ctx.strokeStyle = "#b8c8f0"; ctx.lineWidth = 1.5 * k;
        for (var q = 0; q < 3; q++) {
          var rq = R * (1 - q * 0.14);
          if (rq <= 0) continue;
          ctx.beginPath(); ctx.ellipse(mx, cy, rq, rq * 0.22, 0, 0, TAU); ctx.stroke();
        }
      }
    }
    // the moon's path of glints: longer and brighter on the inhale
    var Lf = 0.3 + 0.64 * lvl, bright = 0.55 + 0.5 * lvl, wave = this.wave;
    ctx.fillStyle = "#dfe7ff";
    for (var i = 0; i < this.rows.length; i++) {
      var row = this.rows[i], d = row.d;
      var f = 1 - d / Lf;
      if (f <= 0) break;
      var base = bright * Math.pow(f, 1.2);
      var disp = 0;
      if (rip && R > 0) {
        var e = Math.abs(row.y - cy) / 0.22, diff = e - R, wdt = S * 0.12;
        disp = ramp * S * 0.05 * Math.sin(diff / (S * 0.02)) * Math.exp(-(diff * diff) / (wdt * wdt));
      }
      for (var n = 0; n < row.n; n++) {
        var sd = row.seed * 17 + n * 3.7;
        var width = S * (0.015 + 0.17 * d) * (0.5 + 0.5 * Math.sin(sd + t * (0.7 + row.seed)));
        var xo = Math.sin(t * (0.6 + row.seed * 0.8) + row.y * 0.045 / k + n) * S * (0.012 + 0.05 * d) * wave + disp + (n - (row.n - 1) / 2) * width * 0.9;
        var a = base * (0.5 + 0.5 * Math.sin(t * (1 + row.seed) + sd)) * (0.75 + 0.25 * wave);
        if (a <= 0.01) continue;
        ctx.globalAlpha = Math.min(1, a);
        var gh = Math.max(2 * k, row.h * 1.1);
        ctx.drawImage(this.glint, mx + xo - width * 0.65, row.y - gh / 2, width * 1.3, gh);
      }
    }
    // faint moonlight on small waves across the lake
    for (var s = 0; s < this.sparkles.length; s++) {
      var sp = this.sparkles[s];
      ctx.globalAlpha = 0.18 * wave * Math.pow(Math.max(0, Math.sin(t * sp.sp + sp.ph)), 6);
      ctx.fillRect(sp.x, sp.y, 10 * k, 1.2 * k);
    }
    ctx.restore();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  };

  window.AmbientScenes = {
    campfire: Campfire,
    rain: RainWindow,
    aurora: Aurora,
    lake: Lake
  };
})();
