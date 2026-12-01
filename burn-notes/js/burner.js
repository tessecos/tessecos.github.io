/**
 * Realistic Distressed Kraft/Parchment Paper Burning Engine
 * (WebGL Shader + Canvas2D Fallback + Unified Full-Screen Flame/Ember/Ash/Matchstick Renderer)
 */
(function () {
  function hash2(x, y, seed) {
    let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function valueNoise(x, y, seed) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, seed);
    const b = hash2(xi + 1, yi, seed);
    const c = hash2(xi, yi + 1, seed);
    const d = hash2(xi + 1, yi + 1, seed);
    return (a + (b - a) * u) + ((c - a) + (a - b - c + d) * u) * v;
  }

  function fbm2(x, y, seed) {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < 4; i++) {
      val += amp * valueNoise(x * freq, y * freq, seed + i * 31);
      freq *= 2.03;
      amp *= 0.5;
    }
    return val;
  }

  const PAPER_THEMES = {
    kraft: {
      center: '#caa878',
      mid: '#b8925e',
      edge: '#916b3b',
      stain: 'rgba(88, 54, 18, 0.22)',
      ink: '#241509',
      meta: 'rgba(52, 32, 14, 0.64)',
      rule: 'rgba(74, 46, 20, 0.22)'
    },
    parchment: {
      center: '#e4cfa6',
      mid: '#d3b888',
      edge: '#ab8954',
      stain: 'rgba(116, 78, 32, 0.19)',
      ink: '#2c1a0c',
      meta: 'rgba(72, 46, 22, 0.60)',
      rule: 'rgba(106, 72, 36, 0.21)'
    }
  };

  // Deckled aged edge polygon points matching CSS clip-path
  const DECKLE_POLY = [
    [0.004, 0.006], [0.12, 0.001], [0.28, 0.005], [0.47, 0.001], [0.66, 0.004], [0.84, 0.001], [0.995, 0.005],
    [0.999, 0.16], [0.994, 0.35], [0.998, 0.54], [0.993, 0.73], [0.998, 0.91], [0.994, 0.994],
    [0.85, 0.999], [0.68, 0.994], [0.51, 0.999], [0.33, 0.995], [0.15, 0.999], [0.005, 0.993],
    [0.001, 0.83], [0.006, 0.64], [0.001, 0.46], [0.005, 0.24]
  ];

  const VERT_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      v_uv.y = 1.0 - v_uv.y;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    varying vec2 v_uv;
    uniform sampler2D u_paperTex;
    uniform sampler2D u_fuelTex;
    uniform float u_time;
    uniform vec2 u_aspect;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.05;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      float rawFuel = texture2D(u_fuelTex, v_uv).r;

      vec2 scaledUv = v_uv * u_aspect;
      float detail = fbm(scaledUv * 24.0) * 0.13 + fbm(scaledUv * 72.0) * 0.055;
      float transitionMask = smoothstep(0.01, 0.22, rawFuel) * smoothstep(0.99, 0.72, rawFuel);
      float f = clamp(rawFuel + (detail - 0.09) * transitionMask * 1.45, 0.0, 1.0);

      if (f < 0.075) {
        discard;
      }

      float curlAmt = smoothstep(0.55, 0.08, f) * 0.012;
      vec2 curlOffset = vec2(
        noise(scaledUv * 14.0 + 3.1) - 0.5,
        noise(scaledUv * 14.0 + 9.7) - 0.5
      ) * curlAmt;
      vec2 sampleUv = clamp(v_uv + curlOffset, 0.002, 0.998);

      vec4 paper = texture2D(u_paperTex, sampleUv);
      if (paper.a < 0.02) {
        discard;
      }
      vec3 col = paper.rgb;

      // 1. Deep roasted scorch halo ahead of char front
      float scorch = smoothstep(0.88, 0.48, f);
      vec3 toasted = col * vec3(0.76, 0.52, 0.28) * 0.82;
      col = mix(col, toasted, scorch * 0.92);

      // 2. Carbonized matte black char zone
      float charMask = smoothstep(0.55, 0.24, f);
      float charCrackle = fbm(scaledUv * 55.0);
      vec3 charCol = vec3(0.06, 0.048, 0.04) + charCrackle * 0.045;
      col = mix(col, charCol, charMask);

      // 3. Incandescent glowing ember rim
      float flicker = 0.76 + 0.36 * fbm(scaledUv * 18.0 + vec2(0.0, u_time * 4.2));
      float rimOuter = smoothstep(0.30, 0.14, f) * smoothstep(0.065, 0.11, f);
      float rimCore = smoothstep(0.18, 0.105, f) * smoothstep(0.072, 0.098, f);

      vec3 emberOrange = vec3(1.0, 0.36, 0.03) * 1.48 * flicker;
      vec3 emberWhiteGold = vec3(1.0, 0.88, 0.52) * 1.68 * flicker;

      col += emberOrange * rimOuter;
      col = mix(col, emberWhiteGold, clamp(rimCore * 0.92, 0.0, 1.0));

      float alpha = smoothstep(0.075, 0.105, f) * paper.a;
      gl_FragColor = vec4(col, alpha);
    }
  `;

  class PaperBurner {
    constructor(burnCanvas, fxCanvas, audio) {
      this.burnCanvas = burnCanvas;
      this.fxCanvas = fxCanvas;
      this.fxCtx = fxCanvas.getContext('2d');
      this.audio = audio;

      this.running = false;
      this.onComplete = null;
      this.onIntensity = null;
      this.overlayRenderer = null; // External matchstick renderer hook
      this.speedMultiplier = 0.085; // Default: uniform 2x slower burn time (~41s) from start to finish

      this.gw = 148;
      this.gh = 192;
      this.fuel = null;
      this.heat = null;
      this.resist = null;
      this.fuelBytes = null;

      this.flames = [];
      this.sparks = [];
      this.ashes = [];
      this.smokes = [];

      this.flameSprite = this._createRadialSprite([
        [0.0, 'rgba(255, 245, 195, 0.95)'],
        [0.28, 'rgba(255, 165, 45, 0.72)'],
        [0.62, 'rgba(235, 68, 8, 0.28)'],
        [1.0, 'rgba(160, 20, 0, 0)']
      ], 64);

      this.smokeSprite = this._createRadialSprite([
        [0.0, 'rgba(145, 130, 114, 0.22)'],
        [0.5, 'rgba(98, 88, 78, 0.09)'],
        [1.0, 'rgba(60, 55, 50, 0)']
      ], 64);

      this.gl = null;
      this.glState = null;
      this.fallbackState = null;

      this._resizeFx = this._resizeFx.bind(this);
      window.addEventListener('resize', this._resizeFx);
      this._resizeFx();
    }

    setOverlayRenderer(fn) {
      this.overlayRenderer = fn;
    }

    setSpeedMultiplier(mult) {
      const num = Number(mult);
      if (Number.isFinite(num) && num >= 0.02 && num <= 2.0) {
        this.speedMultiplier = num;
      }
    }

    _createRadialSprite(stops, size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      for (const [offset, color] of stops) {
        g.addColorStop(offset, color);
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      return c;
    }

    _resizeFx() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.fxDpr = dpr;
      this.fxCanvas.width = Math.round(window.innerWidth * dpr);
      this.fxCanvas.height = Math.round(window.innerHeight * dpr);
      this.fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    /**
     * Captures exact snapshot of the procedural antique parchment canvas + freehand ink OR typed text
     */
    captureSnapshot(noteCard, parchmentCanvas, drawCanvas, noteInput, dateEl, inputMode = 'draw') {
      const rect = noteCard.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));

      const snap = document.createElement('canvas');
      snap.width = Math.round(w * dpr);
      snap.height = Math.round(h * dpr);
      const ctx = snap.getContext('2d');
      ctx.scale(dpr, dpr);

      // 1. Draw the exact procedural antique parchment canvas (including its alpha deckled silhouette!)
      ctx.drawImage(parchmentCanvas, 0, 0, w, h);

      // Composite ink only inside existing opaque parchment pixels (`source-atop`)
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';

      // 2. Header date text
      const headerRect = dateEl.getBoundingClientRect();
      const dateX = headerRect.left - rect.left;
      const dateY = headerRect.top - rect.top + headerRect.height * 0.78;
      const dateStyle = window.getComputedStyle(dateEl);
      ctx.font = `${dateStyle.fontWeight} ${dateStyle.fontSize} ${dateStyle.fontFamily}`;
      ctx.fillStyle = 'rgba(78, 48, 22, 0.56)';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(dateEl.textContent || '', dateX, dateY);

      if (inputMode === 'draw' && drawCanvas && drawCanvas.width > 0 && drawCanvas.height > 0) {
        // 3a. Composite freehand ink handwriting / sketch directly onto the parchment snapshot
        const drawRect = drawCanvas.getBoundingClientRect();
        const dx = drawRect.left - rect.left;
        const dy = drawRect.top - rect.top;
        ctx.drawImage(drawCanvas, dx, dy, drawRect.width, drawRect.height);
      } else if (noteInput) {
        // 3b. Wrapped iron-gall sepia ink text (keyboard typing mode)
        const inputRect = noteInput.getBoundingClientRect();
        const bodyX = inputRect.left - rect.left;
        const bodyY = inputRect.top - rect.top;
        const bodyW = inputRect.width;
        const bodyH = inputRect.height;
        const scrollTop = noteInput.scrollTop || 0;
        const inputStyle = window.getComputedStyle(noteInput);
        const computedLH = parseFloat(inputStyle.lineHeight);
        const lineHeight = Number.isFinite(computedLH) ? computedLH : 30;

        ctx.beginPath();
        ctx.rect(bodyX - 2, bodyY, bodyW + 4, bodyH);
        ctx.clip();

        ctx.font = `${inputStyle.fontWeight} ${inputStyle.fontSize} ${inputStyle.fontFamily}`;
        ctx.fillStyle = 'rgba(42, 24, 10, 0.90)';
        ctx.textBaseline = 'middle';

        const text = noteInput.value || '';
        if (text.length > 0) {
          const lines = this._wrapText(ctx, text, bodyW - 2);
          let cursorY = bodyY + lineHeight * 0.5 - scrollTop;
          for (let i = 0; i < lines.length; i++) {
            if (cursorY > bodyY - lineHeight && cursorY < bodyY + bodyH + lineHeight) {
              ctx.fillText(lines[i], bodyX, cursorY);
            }
            cursorY += lineHeight;
          }
        }
      }
      ctx.restore();

      return { canvas: snap, width: w, height: h, dpr };
    }

    _wrapText(ctx, text, maxWidth) {
      const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
      const wrapped = [];
      for (const para of paragraphs) {
        if (para.length === 0) {
          wrapped.push('');
          continue;
        }
        let line = '';
        for (const ch of para) {
          const test = line + ch;
          if (ctx.measureText(test).width > maxWidth && line.length > 0) {
            wrapped.push(line);
            line = ch;
          } else {
            line = test;
          }
        }
        wrapped.push(line);
      }
      return wrapped;
    }

    start(snapshot, initialPoint, callbacks = {}) {
      this.stopPaperOnly();
      this.onComplete = callbacks.onComplete || null;
      this.onIntensity = callbacks.onIntensity || null;

      this.cardW = snapshot.width;
      this.cardH = snapshot.height;
      this.cardDpr = snapshot.dpr;

      this.gw = 144;
      this.gh = Math.max(120, Math.round(this.gw * (this.cardH / this.cardW)));
      const total = this.gw * this.gh;

      this.fuel = new Float32Array(total);
      this.heat = new Float32Array(total);
      this.resist = new Float32Array(total);
      this.fuelBytes = new Uint8Array(total);

      const seed = Math.floor(Math.random() * 100000);
      for (let y = 0; y < this.gh; y++) {
        const ny = y / (this.gh - 1);
        for (let x = 0; x < this.gw; x++) {
          const nx = x / (this.gw - 1);
          const idx = y * this.gw + x;
          this.fuel[idx] = 1.0;
          this.fuelBytes[idx] = 255;

          const n = fbm2(nx * 6.2, ny * 7.8, seed);
          const edgeDist = Math.min(nx, 1 - nx, ny, 1 - ny);
          const edgeFactor = edgeDist < 0.07 ? 0.72 + (edgeDist / 0.07) * 0.28 : 1.0;
          this.resist[idx] = (0.54 + n * 1.04) * edgeFactor;
        }
      }

      this.burnCanvas.width = snapshot.canvas.width;
      this.burnCanvas.height = snapshot.canvas.height;
      this.burnCanvas.hidden = false;

      if (!this._initWebGL(snapshot.canvas)) {
        this._initFallback2D(snapshot.canvas, seed);
      }

      const pt = initialPoint || { x: 0.7, y: 0.92 };
      this.igniteAt(pt.x, pt.y, 0.072, true);

      this.running = true;
      this.startTime = performance.now();
      this.paperGoneTime = 0;

      if (this.audio) {
        this.audio.playPaperCatch();
        this.audio.startFire();
      }
    }

    igniteAt(nx, ny, radius = 0.065, silent = false) {
      if (!this.heat || !this.fuel) return false;
      const cx = nx * (this.gw - 1);
      const cy = ny * (this.gh - 1);
      const rx = radius * this.gw;
      const ry = radius * this.gh;

      const minX = Math.max(0, Math.floor(cx - rx));
      const maxX = Math.min(this.gw - 1, Math.ceil(cx + rx));
      const minY = Math.max(0, Math.floor(cy - ry));
      const maxY = Math.min(this.gh - 1, Math.ceil(cy + ry));

      let ignitedNew = false;
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = (x - cx) / rx;
          const dy = (y - cy) / ry;
          const d2 = dx * dx + dy * dy;
          if (d2 <= 1) {
            const idx = y * this.gw + x;
            if (this.fuel[idx] > 0.25 && this.heat[idx] < 0.35) {
              ignitedNew = true;
            }
            if (this.fuel[idx] > 0.12) {
              const boost = (1 - d2) * 1.35;
              this.heat[idx] = Math.max(this.heat[idx], 0.68 + boost);
              if (d2 < 0.32 && this.fuel[idx] > 0.45) {
                this.fuel[idx] = 0.45 + d2 * 1.2;
              }
            }
          }
        }
      }
      if (ignitedNew && !silent && this.running && this.audio) {
        this.audio.playPaperCatch();
      }
      return ignitedNew;
    }

    /**
     * Called each animation frame by the unified app loop
     */
    stepFrame(dt, nowMs) {
      const ctx = this.fxCtx;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (this.running) {
        const elapsed = (nowMs - this.startTime) / 1000;
        this._stepBurnSimulation(dt, elapsed);
      }

      if (this.smokes.length || this.ashes.length || this.flames.length || this.sparks.length) {
        this._updateAndRenderParticles(dt);
      }

      if (this.overlayRenderer) {
        this.overlayRenderer(ctx, dt, nowMs);
      }
    }

    _stepBurnSimulation(dt, elapsed) {
      const gw = this.gw;
      const gh = this.gh;
      const fuel = this.fuel;
      const heat = this.heat;
      const resist = this.resist;
      const fuelBytes = this.fuelBytes;

      const subSteps = 2;
      const simDt = dt * this.speedMultiplier;
      const subDt = simDt / subSteps;
      const activeFrontCells = [];
      let remainingCells = 0;

      for (let s = 0; s < subSteps; s++) {
        const lastPass = s === subSteps - 1;
        for (let y = 0; y < gh; y++) {
          const row = y * gw;
          for (let x = 0; x < gw; x++) {
            const idx = row + x;
            let f = fuel[idx];
            if (f <= 0.001) {
              if (lastPass) fuelBytes[idx] = 0;
              continue;
            }

            let h = heat[idx];
            if (h > 0.28) {
              const burnSpeed = (0.74 + Math.min(1.1, h) * 0.8) / resist[idx];
              const prevF = f;
              f = Math.max(0, f - burnSpeed * subDt);
              fuel[idx] = f;

              const emit = subDt * 6.7;
              if (y > 0) heat[idx - gw] += emit * 1.74;
              if (y < gh - 1) heat[idx + gw] += emit * 0.68;
              if (x > 0) heat[idx - 1] += emit * 1.05;
              if (x < gw - 1) heat[idx + 1] += emit * 1.05;
              if (y > 0 && x > 0) heat[idx - gw - 1] += emit * 0.78;
              if (y > 0 && x < gw - 1) heat[idx - gw + 1] += emit * 0.78;
              if (y < gh - 1 && x > 0) heat[idx + gw - 1] += emit * 0.35;
              if (y < gh - 1 && x < gw - 1) heat[idx + gw + 1] += emit * 0.35;

              if (prevF >= 0.09 && f < 0.09 && Math.random() < 0.09) {
                this._spawnAsh(x / (gw - 1), y / (gh - 1));
              }
            }

            if (lastPass) {
              if (f > 0.08) remainingCells++;
              if (f > 0.09 && f < 0.48) {
                activeFrontCells.push(idx);
              }
              fuelBytes[idx] = Math.round(f * 255);
            }
          }
        }
      }

      if (this.gl && this.glState) {
        this._renderWebGL(elapsed);
      } else if (this.fallbackState) {
        this._renderFallback2D();
      }

      const rawIntensity = Math.min(1, activeFrontCells.length / (gw * 1.65));
      if (this.onIntensity) {
        this.onIntensity(rawIntensity);
      }
      if (this.audio) {
        this.audio.updateFire(rawIntensity, dt);
      }

      this._emitFrontParticles(activeFrontCells, dt);

      if (remainingCells === 0) {
        if (this.paperGoneTime === 0) {
          this.paperGoneTime = elapsed;
          this.burnCanvas.hidden = true;
        }
        // Show the "Take Another Sheet" screen right after the paper is gone (leftover embers keep fading on the FX canvas)
        if (elapsed - this.paperGoneTime > 0.2) {
          const doneCb = this.onComplete;
          this.stopPaperOnly();
          if (doneCb) doneCb();
        }
      }
    }

    _initWebGL(snapCanvas) {
      try {
        const gl = this.burnCanvas.getContext('webgl', {
          alpha: true,
          premultipliedAlpha: false,
          antialias: false
        });
        if (!gl) return false;

        const vs = this._compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
        const fs = this._compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
        if (!vs || !fs) return false;

        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW
        );

        const paperTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, paperTex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLIED_ALPHA_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snapCanvas);

        const fuelTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, fuelTex);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.LUMINANCE,
          this.gw,
          this.gh,
          0,
          gl.LUMINANCE,
          gl.UNSIGNED_BYTE,
          this.fuelBytes
        );

        this.gl = gl;
        this.glState = {
          prog,
          buf,
          paperTex,
          fuelTex,
          aPos: gl.getAttribLocation(prog, 'a_pos'),
          uPaper: gl.getUniformLocation(prog, 'u_paperTex'),
          uFuel: gl.getUniformLocation(prog, 'u_fuelTex'),
          uTime: gl.getUniformLocation(prog, 'u_time'),
          uAspect: gl.getUniformLocation(prog, 'u_aspect')
        };
        return true;
      } catch (_) {
        return false;
      }
    }

    _compileShader(gl, type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    _initFallback2D(snapCanvas, seed) {
      const w = this.burnCanvas.width;
      const h = this.burnCanvas.height;
      const ctx = this.burnCanvas.getContext('2d');
      ctx.drawImage(snapCanvas, 0, 0);
      const srcData = ctx.getImageData(0, 0, w, h);
      const outData = ctx.createImageData(w, h);
      const micro = new Float32Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          micro[y * w + x] = (fbm2((x / w) * 24, (y / h) * 30, seed + 99) - 0.5) * 0.18;
        }
      }
      this.fallbackState = { ctx, src: srcData.data, out: outData, micro, w, h };
    }

    _renderWebGL(elapsed) {
      const gl = this.gl;
      const st = this.glState;
      gl.viewport(0, 0, this.burnCanvas.width, this.burnCanvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(st.prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, st.buf);
      gl.enableVertexAttribArray(st.aPos);
      gl.vertexAttribPointer(st.aPos, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, st.paperTex);
      gl.uniform1i(st.uPaper, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, st.fuelTex);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        this.gw,
        this.gh,
        gl.LUMINANCE,
        gl.UNSIGNED_BYTE,
        this.fuelBytes
      );
      gl.uniform1i(st.uFuel, 1);

      gl.uniform1f(st.uTime, elapsed);
      gl.uniform2f(st.uAspect, 1.0, this.cardH / this.cardW);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    _renderFallback2D() {
      const fb = this.fallbackState;
      const { src, out, micro, w, h } = fb;
      const dst = out.data;
      const gw = this.gw;
      const gh = this.gh;
      const fuel = this.fuel;

      for (let y = 0; y < h; y++) {
        const gy = Math.min(gh - 1, Math.floor((y / h) * gh));
        const rowOff = gy * gw;
        for (let x = 0; x < w; x++) {
          const gx = Math.min(gw - 1, Math.floor((x / w) * gw));
          const pIdx = y * w + x;
          const off = pIdx * 4;
          const rawF = fuel[rowOff + gx];
          const f = rawF > 0.02 && rawF < 0.96 ? rawF + micro[pIdx] : rawF;

          if (f < 0.08 || src[off + 3] < 5) {
            dst[off + 3] = 0;
            continue;
          }
          let r = src[off];
          let g = src[off + 1];
          let b = src[off + 2];

          if (f < 0.85) {
            const t = Math.min(1, (0.85 - f) / 0.35);
            r *= 1 - t * 0.28;
            g *= 1 - t * 0.48;
            b *= 1 - t * 0.68;
          }
          if (f < 0.52) {
            const c = Math.min(1, (0.52 - f) / 0.28);
            r = r * (1 - c) + 16 * c;
            g = g * (1 - c) + 13 * c;
            b = b * (1 - c) + 10 * c;
          }
          if (f < 0.24) {
            const e = Math.sin(((0.24 - f) / 0.16) * Math.PI);
            r = Math.min(255, r + e * 255);
            g = Math.min(255, g + e * 145);
            b = Math.min(255, b + e * 35);
          }
          dst[off] = r;
          dst[off + 1] = g;
          dst[off + 2] = b;
          dst[off + 3] = src[off + 3];
        }
      }
      fb.ctx.putImageData(out, 0, 0);
    }

    _emitFrontParticles(frontCells, dt) {
      if (frontCells.length === 0) return;
      const rect = this.burnCanvas.getBoundingClientRect();
      const gw = this.gw;
      const gh = this.gh;

      const flameCount = Math.min(24, Math.ceil(frontCells.length * dt * 2.6));
      for (let i = 0; i < flameCount; i++) {
        if (this.flames.length > 180) break;
        const cell = frontCells[(Math.random() * frontCells.length) | 0];
        const nx = (cell % gw) / (gw - 1);
        const ny = Math.floor(cell / gw) / (gh - 1);

        this.flames.push({
          x: rect.left + nx * rect.width + (Math.random() - 0.5) * 8,
          y: rect.top + ny * rect.height,
          vx: (Math.random() - 0.5) * 22,
          vy: -(38 + Math.random() * 68),
          size: 16 + Math.random() * 24,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2
        });
      }

      const sparkCount = Math.random() < frontCells.length * dt * 0.34 ? 2 : 0;
      for (let i = 0; i < sparkCount; i++) {
        if (this.sparks.length > 100) break;
        const cell = frontCells[(Math.random() * frontCells.length) | 0];
        const nx = (cell % gw) / (gw - 1);
        const ny = Math.floor(cell / gw) / (gh - 1);

        this.sparks.push({
          x: rect.left + nx * rect.width,
          y: rect.top + ny * rect.height,
          vx: (Math.random() - 0.5) * 48,
          vy: -(65 + Math.random() * 115),
          r: 1.1 + Math.random() * 1.9,
          life: 0,
          maxLife: 0.75 + Math.random() * 1.15,
          seed: Math.random() * 10
        });
      }

      if (Math.random() < Math.min(0.65, frontCells.length * dt * 0.25) && this.smokes.length < 48) {
        const cell = frontCells[(Math.random() * frontCells.length) | 0];
        const nx = (cell % gw) / (gw - 1);
        const ny = Math.floor(cell / gw) / (gh - 1);

        this.smokes.push({
          x: rect.left + nx * rect.width,
          y: rect.top + ny * rect.height - 10,
          vx: (Math.random() - 0.5) * 18,
          vy: -(28 + Math.random() * 34),
          size: 26 + Math.random() * 32,
          life: 0,
          maxLife: 1.4 + Math.random() * 1.2
        });
      }
    }

    spawnSparkBurst(x, y, count = 12, speedScale = 1) {
      for (let i = 0; i < count; i++) {
        if (this.sparks.length > 140) break;
        const ang = Math.random() * Math.PI * 2;
        const spd = (35 + Math.random() * 120) * speedScale;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 25,
          r: 1.0 + Math.random() * 1.8,
          life: 0,
          maxLife: 0.22 + Math.random() * 0.42,
          seed: Math.random() * 10
        });
      }
    }

    spawnSmokePuff(x, y, size = 22) {
      if (this.smokes.length > 60) return;
      this.smokes.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 16,
        vy: -(22 + Math.random() * 28),
        size,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.8
      });
    }

    _spawnAsh(nx, ny) {
      if (this.ashes.length > 75) return;
      const rect = this.burnCanvas.getBoundingClientRect();
      this.ashes.push({
        x: rect.left + nx * rect.width,
        y: rect.top + ny * rect.height,
        vx: (Math.random() - 0.5) * 34,
        vy: -(18 + Math.random() * 44),
        w: 3 + Math.random() * 4.5,
        h: 2 + Math.random() * 3.2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 5,
        life: 0,
        maxLife: 1.1 + Math.random() * 1.1
      });
    }

    _updateAndRenderParticles(dt) {
      const ctx = this.fxCtx;

      ctx.globalCompositeOperation = 'source-over';
      for (let i = this.smokes.length - 1; i >= 0; i--) {
        const p = this.smokes[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.smokes.splice(i, 1);
          continue;
        }
        const t = p.life / p.maxLife;
        p.x += (p.vx + Math.sin(p.life * 2.5) * 12) * dt;
        p.y += p.vy * dt;
        const sz = p.size * (1 + t * 1.6);
        ctx.globalAlpha = Math.sin(t * Math.PI) * 0.34;
        ctx.drawImage(this.smokeSprite, p.x - sz / 2, p.y - sz / 2, sz, sz);
      }

      for (let i = this.ashes.length - 1; i >= 0; i--) {
        const a = this.ashes[i];
        a.life += dt;
        if (a.life >= a.maxLife) {
          this.ashes.splice(i, 1);
          continue;
        }
        const t = a.life / a.maxLife;
        a.x += (a.vx + Math.sin(a.life * 5 + a.rot) * 18) * dt;
        a.y += a.vy * dt;
        a.rot += a.vRot * dt;

        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.rot);
        ctx.globalAlpha = (1 - t) * 0.78;
        ctx.fillStyle = '#241e1a';
        ctx.beginPath();
        ctx.moveTo(-a.w * 0.5, -a.h * 0.4);
        ctx.lineTo(a.w * 0.5, -a.h * 0.2);
        ctx.lineTo(a.w * 0.3, a.h * 0.5);
        ctx.lineTo(-a.w * 0.4, a.h * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.globalCompositeOperation = 'lighter';

      for (let i = this.flames.length - 1; i >= 0; i--) {
        const f = this.flames[i];
        f.life += dt;
        if (f.life >= f.maxLife) {
          this.flames.splice(i, 1);
          continue;
        }
        const t = f.life / f.maxLife;
        f.x += (f.vx + Math.sin(f.phase + f.life * 11) * 24) * dt;
        f.y += f.vy * dt;
        const sz = f.size * (1 - t * 0.62);
        ctx.globalAlpha = (1 - t) * 0.68;
        ctx.drawImage(this.flameSprite, f.x - sz / 2, f.y - sz * 0.65, sz, sz * 1.35);
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        const t = s.life / s.maxLife;
        s.x += (s.vx + Math.sin(s.seed + s.life * 8) * 28) * dt;
        s.y += s.vy * dt;
        s.vy += 45 * dt;

        ctx.globalAlpha = Math.max(0, 1 - t * t);
        ctx.fillStyle = t < 0.35 ? '#ffe89e' : '#ff771c';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (1 - t * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    stopPaperOnly() {
      this.running = false;
      if (this.audio) {
        this.audio.stopFire();
      }
      if (this.onIntensity) {
        this.onIntensity(0);
      }

      if (this.gl && this.glState) {
        try {
          this.gl.clear(this.gl.COLOR_BUFFER_BIT);
          this.gl.deleteTexture(this.glState.paperTex);
          this.gl.deleteTexture(this.glState.fuelTex);
          this.gl.deleteBuffer(this.glState.buf);
          this.gl.deleteProgram(this.glState.prog);
        } catch (_) {}
        this.glState = null;
      }

      if (this.fallbackState) {
        this.fallbackState.src.fill(0);
        this.fallbackState.out.data.fill(0);
        this.fallbackState.ctx.clearRect(0, 0, this.fallbackState.w, this.fallbackState.h);
        this.fallbackState = null;
      }

      this.burnCanvas.hidden = true;
    }

    stop() {
      this.stopPaperOnly();
      this.flames.length = 0;
      this.sparks.length = 0;
      this.ashes.length = 0;
      this.smokes.length = 0;
    }
  }

  window.PaperBurner = PaperBurner;
})();
