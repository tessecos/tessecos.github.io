/**
 * Procedural Antique Parchment (古旧羊皮纸) Texture & Deckled Silhouette Generator
 *
 * Generates an authentic, non-uniform vellum/parchment canvas featuring:
 * - Organic hand-torn / weathered deckled outer silhouette (irregular wavy edges & worn corners)
 * - Multi-octave cloudy translucency & warm ivory-ochre-sepia mottling
 * - Subtle 3D surface cockling / waviness shading under warm directional light
 * - Asymmetric oxidized burnt-umber edge patina & faint aged moisture ring stains
 * - Authentic "foxing" oxidation spots and fine organic fibers
 */
(function () {
  class ParchmentGenerator {
    constructor() {
      this.perm = new Uint8Array(512);
      this.reseed(Date.now());
    }

    reseed(seed) {
      let s = (seed >>> 0) || 1337;
      const p = new Uint8Array(256);
      for (let i = 0; i < 256; i++) p[i] = i;
      for (let i = 255; i > 0; i--) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const j = s % (i + 1);
        const tmp = p[i];
        p[i] = p[j];
        p[j] = tmp;
      }
      for (let i = 0; i < 512; i++) {
        this.perm[i] = p[i & 255];
      }
      this.seed = s;
    }

    _noise2(x, y) {
      const perm = this.perm;
      const xi = Math.floor(x) & 255;
      const yi = Math.floor(y) & 255;
      const xf = x - Math.floor(x);
      const yf = y - Math.floor(y);

      const u = xf * xf * (3 - 2 * xf);
      const v = yf * yf * (3 - 2 * yf);

      const aa = perm[perm[xi] + yi];
      const ab = perm[perm[xi] + yi + 1];
      const ba = perm[perm[xi + 1] + yi];
      const bb = perm[perm[xi + 1] + yi + 1];

      const n00 = aa / 255;
      const n10 = ba / 255;
      const n01 = ab / 255;
      const n11 = bb / 255;

      const nx0 = n00 + (n10 - n00) * u;
      const nx1 = n01 + (n11 - n01) * u;
      return nx0 + (nx1 - nx0) * v;
    }

    _fbm(x, y, octaves) {
      let val = 0;
      let amp = 0.5;
      let freq = 1;
      for (let i = 0; i < octaves; i++) {
        val += amp * this._noise2(x * freq, y * freq);
        freq *= 2.07;
        amp *= 0.5;
      }
      return val;
    }

    /**
     * Renders a unique antique parchment sheet onto targetCanvas matching CSS size (w x h)
     */
    render(targetCanvas, cssW, cssH, customSeed) {
      if (customSeed !== undefined) {
        this.reseed(customSeed);
      } else {
        this.reseed((Date.now() ^ Math.floor(Math.random() * 0xffffff)) >>> 0);
      }

      // Render texture at crisp ~1.25x–1.5x internal resolution for organic detail & fast generation
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(64, Math.round(cssW * scale));
      const h = Math.max(64, Math.round(cssH * scale));
      targetCanvas.width = w;
      targetCanvas.height = h;

      const ctx = targetCanvas.getContext('2d');
      const img = ctx.createImageData(w, h);
      const data = img.data;

      // Subtle organic aged vellum mottling patches (soft broad irregular washes)
      const rings = [
        {
          cx: 0.20 + this._noise2(1.2, 3.4) * 0.24,
          cy: 0.18 + this._noise2(5.1, 2.3) * 0.22,
          r: 0.26 + this._noise2(7.7, 1.9) * 0.14,
          strength: 0.048
        },
        {
          cx: 0.70 + this._noise2(4.4, 8.1) * 0.20,
          cy: 0.74 + this._noise2(2.9, 6.5) * 0.18,
          r: 0.28 + this._noise2(9.2, 3.8) * 0.15,
          strength: 0.052
        }
      ];

      const invW = 1 / w;
      const invH = 1 / h;
      const aspect = h / w;

      for (let y = 0; y < h; y++) {
        const ny = y * invH;
        const ay = ny * aspect;

        for (let x = 0; x < w; x++) {
          const nx = x * invW;
          const idx = (y * w + x) * 4;

          // 1. Organic hand-torn / weathered deckled edge distance
          const edgeWaveCoarse = (this._fbm(nx * 5.5 + 11.3, ay * 5.5 + 4.7, 3) - 0.47) * 0.024;
          const edgeWaveFine = (this._fbm(nx * 28.0 + 3.1, ay * 28.0 + 8.9, 2) - 0.48) * 0.0075;
          const nick = Math.pow(this._noise2(nx * 19.0 + 31.0, ay * 19.0 + 17.0), 5) * 0.014;

          const margin = 0.015 + edgeWaveCoarse + edgeWaveFine + nick;
          const dLeft = nx - margin;
          const dRight = (1 - nx) - margin;
          const dTop = ny - margin * 0.88;
          const dBottom = (1 - ny) - margin * 0.88;

          // Softly worn asymmetric corners
          const cornerRadius = 0.028 + this._noise2(nx * 4 + 2, ny * 4 + 9) * 0.018;
          const qx = Math.max(0, cornerRadius - Math.min(dLeft, dRight));
          const qy = Math.max(0, cornerRadius - Math.min(dTop, dBottom));
          const cornerCut = Math.hypot(qx, qy) - cornerRadius;

          const rawEdgeDist = Math.min(dLeft, dRight, dTop, dBottom, -cornerCut);

          if (rawEdgeDist < -0.004) {
            data[idx + 3] = 0;
            continue;
          }

          // Anti-aliased fibrous edge alpha
          const alpha = rawEdgeDist >= 0.003
            ? 255
            : Math.round(Math.max(0, Math.min(1, (rawEdgeDist + 0.004) / 0.007)) * 255);

          // 2. Cloudy Vellum Base Tone (warm creamy ivory <-> golden ochre <-> aged buff)
          const cloudBroad = this._fbm(nx * 2.7 + 5.2, ay * 2.7 + 9.4, 4);
          const cloudMed = this._fbm(nx * 7.8 + 19.1, ay * 7.8 + 14.6, 3);
          const poreFine = this._noise2(nx * 68.0, ay * 68.0) * 0.6 + this._noise2(nx * 145.0, ay * 145.0) * 0.4;

          // 3D subtle parchment cockling / surface undulation normal shading
          const hA = this._fbm(nx * 3.8 + 40.0, ay * 3.8 + 12.0, 3);
          const hB = this._fbm((nx + 0.008) * 3.8 + 40.0, (ay + 0.008) * 3.8 + 12.0, 3);
          const cockleShade = (hA - hB) * 1.9; // directional relief highlight/shadow

          const baseMix = cloudBroad * 0.65 + cloudMed * 0.35;
          // Creamy antique羊皮纸 palette: warm parchment ivory (#eee1c6) to aged golden vellum (#d2b586)
          let r = 210 + baseMix * 34 + cockleShade * 28 + (poreFine - 0.5) * 9;
          let g = 183 + baseMix * 37 + cockleShade * 25 + (poreFine - 0.5) * 8;
          let b = 136 + baseMix * 38 + cockleShade * 20 + (poreFine - 0.5) * 7;

          // 3. Soft organic aged moisture washes (heavily domain-warped, never geometric circles)
          for (let k = 0; k < rings.length; k++) {
            const rg = rings[k];
            const warp = (cloudBroad - 0.5) * 0.18 + (cloudMed - 0.5) * 0.11;
            const dist = Math.hypot(nx - rg.cx, (ny - rg.cy) * aspect) + warp;
            if (dist < rg.r * 1.25) {
              const normD = dist / rg.r;
              const rim = Math.exp(-Math.pow((normD - 0.88) / 0.26, 2)) * 0.65;
              const fill = normD < 0.88 ? 0.35 : 0;
              const stainAmt = (rim + fill) * rg.strength;
              r *= 1 - stainAmt * 0.55;
              g *= 1 - stainAmt * 0.78;
              b *= 1 - stainAmt * 1.12;
            }
          }

          // 4. Asymmetric Oxidized Aged Patina around Perimeter & Corners
          const patinaWidth = 0.075 + cloudBroad * 0.12;
          if (rawEdgeDist < patinaWidth) {
            const t = 1 - rawEdgeDist / patinaWidth;
            const patina = t * t * (0.50 + cloudMed * 0.50);
            r = r * (1 - patina * 0.31) + 122 * (patina * 0.12);
            g = g * (1 - patina * 0.43) + 82 * (patina * 0.10);
            b = b * (1 - patina * 0.59) + 38 * (patina * 0.08);
          }

          // Darkened raw seared/worn rim right at the torn outer 3-4px
          if (rawEdgeDist < 0.013) {
            const rimDark = 1 - rawEdgeDist / 0.013;
            const rd = rimDark * rimDark * 0.44;
            r *= 1 - rd * 0.62;
            g *= 1 - rd * 0.72;
            b *= 1 - rd * 0.82;
          }

          data[idx] = Math.max(0, Math.min(255, Math.round(r)));
          data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
          data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
          data[idx + 3] = alpha;
        }
      }

      ctx.putImageData(img, 0, 0);

      // 5. Delicate organic foxing specks, parchment fibers & subtle handling crease (masked inside sheet)
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';

      // Organic round/irregular foxing spots & mineral flecks (zero grid artifacts)
      for (let i = 0; i < 95; i++) {
        const sx = (0.03 + this._noise2(i * 3.17, 1.7) * 0.94) * w;
        const sy = (0.03 + this._noise2(8.3, i * 2.63) * 0.94) * h;
        const sr = (0.6 + Math.pow(this._noise2(i * 1.1, 4.9), 2) * 2.8) * scale;
        const op = 0.04 + this._noise2(i * 0.9, 7.2) * 0.09;
        const fg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
        fg.addColorStop(0, `rgba(104, 62, 24, ${op.toFixed(3)})`);
        fg.addColorStop(1, 'rgba(104, 62, 24, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle worn fold line (irregular broken opacity, not a sharp vector line)
      const foldY = h * (0.49 + (this._noise2(2.2, 8.8) - 0.5) * 0.04);
      ctx.strokeStyle = 'rgba(128, 92, 52, 0.11)';
      ctx.lineWidth = Math.max(1, scale * 1.1);
      ctx.beginPath();
      for (let x = w * 0.03; x < w * 0.97; x += 6) {
        const waveY = foldY + (this._noise2(x * 0.03, 4.1) - 0.5) * 2.2;
        if (x === w * 0.03) ctx.moveTo(x, waveY);
        else ctx.lineTo(x, waveY);
      }
      ctx.stroke();

      // Tiny curved collagen/linen fibers embedded in the vellum
      for (let i = 0; i < 180; i++) {
        const fx = (0.04 + this._noise2(i * 1.37, 2.1) * 0.92) * w;
        const fy = (0.04 + this._noise2(5.7, i * 1.91) * 0.92) * h;
        const ang = this._noise2(i * 0.7, i * 0.3) * Math.PI * 2;
        const len = (2.5 + this._noise2(i, 9.4) * 5.5) * scale;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(110, 74, 36, 0.12)' : 'rgba(145, 108, 64, 0.08)';
        ctx.lineWidth = 0.7 * scale;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(
          fx + Math.cos(ang + 0.4) * len * 0.5,
          fy + Math.sin(ang + 0.4) * len * 0.5,
          fx + Math.cos(ang) * len,
          fy + Math.sin(ang) * len
        );
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  window.ParchmentGenerator = ParchmentGenerator;
})();
