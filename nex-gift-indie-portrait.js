/**
 * Nex gift: indie_portrait — original animated 2.5D indie character (cigarette, smoke, hair physics).
 * Source: animated_2_5d_indie_character_portrait (adapted for Nex gift canvas).
 */
(function (global) {
  'use strict';

  // Local rendering surface for patterns (original used the main canvas ctx)
  const _assetCanvas = (typeof document !== 'undefined') ? document.createElement('canvas') : null;
  const ctx = _assetCanvas ? _assetCanvas.getContext('2d') : null;
  let width = 512, height = 512;
  let grainPattern = null;
  let fabricPattern = null;
  let smokeSprites = [];
  let emberSmokeSprite = null;

const PERM = new Uint8Array(512);
const GRAD2 = [
  [1, 1], [-1, 1], [1, -1], [-1, -1],
  [1, 0], [-1, 0], [0, 1], [0, -1]
];

(function initNoise() {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let seed = 73919;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
})();

function fade(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function noise2D(x, y) {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);
  const u = fade(xf);
  const v = fade(yf);

  const aa = PERM[PERM[X] + Y] & 7;
  const ab = PERM[PERM[X] + Y + 1] & 7;
  const ba = PERM[PERM[X + 1] + Y] & 7;
  const bb = PERM[PERM[X + 1] + Y + 1] & 7;

  const gAA = GRAD2[aa][0] * xf + GRAD2[aa][1] * yf;
  const gBA = GRAD2[ba][0] * (xf - 1) + GRAD2[ba][1] * yf;
  const gAB = GRAD2[ab][0] * xf + GRAD2[ab][1] * (yf - 1);
  const gBB = GRAD2[bb][0] * (xf - 1) + GRAD2[bb][1] * (yf - 1);

  return lerp(lerp(gAA, gBA, u), lerp(gAB, gBB, u), v);
}

/**
 * Smooth layered wave + warped gradient field for silky organic topographic contours
 */
function topoField(x, y, t) {
  const warpX = Math.sin(y * 1.45 + t * 0.14) * 0.28 + noise2D(x * 0.9 + t * 0.045, y * 0.9 - t * 0.035) * 0.55;
  const warpY = Math.cos(x * 1.35 - t * 0.12) * 0.28 + noise2D(x * 0.9 - t * 0.038, y * 0.9 + t * 0.042) * 0.55;
  const n1 = noise2D(x * 1.12 + warpX + t * 0.05, y * 1.12 + warpY - t * 0.04);
  const n2 = noise2D(x * 2.05 - warpY * 0.65 - t * 0.04, y * 2.05 + warpX * 0.65 + t * 0.045);
  return n1 * 0.72 + n2 * 0.28;
}

// =========================================================================
// 2. PRE-RENDERED PROCEDURAL TEXTURES (Film Grain, Fabric Grit, Smoke)
// =========================================================================
function buildProceduralAssets() {
  // A. Fine Paper/Film Grain Tile (192x192, cached as CanvasPattern)
  const gc = document.createElement('canvas');
  gc.width = 192;
  gc.height = 192;
  const gctx = gc.getContext('2d');
  const gimg = gctx.createImageData(192, 192);
  const gd = gimg.data;
  for (let i = 0; i < gd.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    gd[i] = v;
    gd[i + 1] = v;
    gd[i + 2] = v;
    gd[i + 3] = Math.random() > 0.45 ? 19 : 8;
  }
  gctx.putImageData(gimg, 0, 0);
  grainPattern = ctx.createPattern(gc, 'repeat');

  // B. Subtle Hoodie Crosshatch & Fabric Grain Pattern (64x64)
  const fc = document.createElement('canvas');
  fc.width = 64;
  fc.height = 64;
  const fctx = fc.getContext('2d');
  const fimg = fctx.createImageData(64, 64);
  for (let i = 0; i < fimg.data.length; i += 4) {
    const isLight = Math.random() > 0.52;
    fimg.data[i] = isLight ? 240 : 0;
    fimg.data[i + 1] = isLight ? 240 : 0;
    fimg.data[i + 2] = isLight ? 248 : 0;
    fimg.data[i + 3] = Math.floor(Math.random() * 10);
  }
  fctx.putImageData(fimg, 0, 0);
  // Subtle diagonal weave micro-lines
  fctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  fctx.lineWidth = 1;
  for (let x = -64; x < 128; x += 6) {
    fctx.beginPath();
    fctx.moveTo(x, 0);
    fctx.lineTo(x + 64, 64);
    fctx.stroke();
  }
  fabricPattern = ctx.createPattern(fc, 'repeat');

  // C. Painterly Gritty Smoke Puff Sprites (5 organic dappled variants)
  smokeSprites = [];
  for (let s = 0; s < 5; s++) {
    const size = 144;
    const sc = document.createElement('canvas');
    sc.width = size;
    sc.height = size;
    const sctx = sc.getContext('2d');
    const simg = sctx.createImageData(size, size);
    const sd = simg.data;
    const cx = size * 0.5;
    const cy = size * 0.5;
    const seedOff = s * 23.71 + 4.1;

    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const dx = (px - cx) / (size * 0.43);
        const dy = (py - cy) / (size * 0.43);
        const dist = Math.sqrt(dx * dx + dy * dy);
        const coarse = noise2D(px * 0.058 + seedOff, py * 0.058 + seedOff) * 0.34;
        const fine = noise2D(px * 0.21 - seedOff, py * 0.21 + seedOff) * 0.16;
        const d = dist + coarse + fine;

        if (d < 1.0) {
          const falloff = Math.pow(Math.max(0, 1.0 - d), 0.78);
          // Slightly darker wispy outer rim for sketchy comic smoke look
          const rimDarken = d > 0.72 ? (d - 0.72) * 165 : 0;
          const dapple = (Math.random() - 0.5) * 24;
          // Palette: #8b8d94 (139,141,148) to #c5c6cc (197,198,204)
          const baseVal = 142 + falloff * 58 + fine * 36 + dapple - rimDarken;
          const r = Math.max(76, Math.min(212, baseVal - 2));
          const g = Math.max(78, Math.min(214, baseVal));
          const b = Math.max(84, Math.min(220, baseVal + 5));
          const idx = (py * size + px) * 4;
          sd[idx] = r;
          sd[idx + 1] = g;
          sd[idx + 2] = b;
          sd[idx + 3] = Math.min(255, Math.floor(falloff * 232));
        }
      }
    }
    sctx.putImageData(simg, 0, 0);
    smokeSprites.push(sc);
  }

  // D. Warm Ember-Tinted Smoke Puff Sprite (for smoke right above the glowing tip)
  {
    const size = 96;
    const ec = document.createElement('canvas');
    ec.width = size;
    ec.height = size;
    const ectx = ec.getContext('2d');
    const grad = ectx.createRadialGradient(size * 0.5, size * 0.5, 2, size * 0.5, size * 0.5, size * 0.46);
    grad.addColorStop(0, 'rgba(255, 148, 72, 0.75)');
    grad.addColorStop(0.5, 'rgba(255, 92, 38, 0.32)');
    grad.addColorStop(1, 'rgba(255, 70, 25, 0)');
    ectx.fillStyle = grad;
    ectx.fillRect(0, 0, size, size);
    emberSmokeSprite = ec;
  }
}

// =========================================================================
// 3. SMOOTH FLICKER-FREE MARCHING SQUARES TOPOGRAPHIC CONTOUR BACKGROUND
// =========================================================================
const topoGrid = {
  cols: 74,
  rows: 58,
  values: null
};

function updateTopoGridSize() {
  const aspect = width / Math.max(1, height);
  topoGrid.cols = Math.max(52, Math.min(86, Math.round(64 * Math.sqrt(aspect))));
  topoGrid.rows = Math.max(46, Math.min(78, Math.round(64 / Math.sqrt(aspect))));
  topoGrid.values = new Float32Array((topoGrid.cols + 1) * (topoGrid.rows + 1));
}

const MS_SEGMENTS = [
  [],
  [[3, 2]],
  [[2, 1]],
  [[3, 1]],
  [[0, 1]],
  [[0, 3], [2, 1]],
  [[0, 2]],
  [[0, 3]],
  [[0, 3]],
  [[0, 2]],
  [[0, 1], [3, 2]],
  [[0, 1]],
  [[3, 1]],
  [[2, 1]],
  [[3, 2]],
  []
];

function safeInterp(iso, vA, vB) {
  const dv = vB - vA;
  if (Math.abs(dv) < 1e-6) return 0.5;
  const t = (iso - vA) / dv;
  return t < 0 ? 0 : (t > 1 ? 1 : t);
}

function drawTopographicBackground(t, parX, parY) {
  // Pitch-black void
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, width, height);

  const cols = topoGrid.cols;
  const rows = topoGrid.rows;
  const vals = topoGrid.values;
  if (!vals) return;

  const pad = 48;
  const spanW = width + pad * 2;
  const spanH = height + pad * 2;
  const cellW = spanW / cols;
  const cellH = spanH / rows;
  const startX = -pad + parX;
  const startY = -pad + parY;

  const fieldScale = 2.95 / Math.min(width, height);

  // Evaluate scalar field across grid
  for (let r = 0; r <= rows; r++) {
    const wy = (startY + r * cellH) * fieldScale;
    const rowOff = r * (cols + 1);
    for (let c = 0; c <= cols; c++) {
      const wx = (startX + c * cellW) * fieldScale;
      vals[rowOff + c] = topoField(wx, wy, t);
    }
  }

  // Contour levels with subtle varying opacity (0.55 - 0.85) for depth
  const contourLevels = [
    { iso: -0.60, alpha: 0.58, lw: 0.95 },
    { iso: -0.44, alpha: 0.72, lw: 1.05 },
    { iso: -0.28, alpha: 0.84, lw: 1.15 },
    { iso: -0.12, alpha: 0.64, lw: 0.95 },
    { iso:  0.04, alpha: 0.85, lw: 1.18 },
    { iso:  0.20, alpha: 0.70, lw: 1.02 },
    { iso:  0.36, alpha: 0.82, lw: 1.12 },
    { iso:  0.52, alpha: 0.62, lw: 0.95 },
    { iso:  0.68, alpha: 0.55, lw: 0.90 }
  ];

  const baseLW = Math.max(1.3, Math.min(width, height) * 0.0022);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let l = 0; l < contourLevels.length; l++) {
    const { iso, alpha, lw } = contourLevels[l];
    ctx.beginPath();

    for (let r = 0; r < rows; r++) {
      const r0 = r * (cols + 1);
      const r1 = r0 + (cols + 1);
      const y0 = startY + r * cellH;
      const y1 = y0 + cellH;

      for (let c = 0; c < cols; c++) {
        const v0 = vals[r0 + c];
        const v1 = vals[r0 + c + 1];
        const v2 = vals[r1 + c + 1];
        const v3 = vals[r1 + c];

        let mask = 0;
        if (v0 > iso) mask |= 8;
        if (v1 > iso) mask |= 4;
        if (v2 > iso) mask |= 2;
        if (v3 > iso) mask |= 1;

        if (mask === 0 || mask === 15) continue;

        const x0 = startX + c * cellW;
        const x1 = x0 + cellW;
        const segs = MS_SEGMENTS[mask];

        for (let s = 0; s < segs.length; s++) {
          const eA = segs[s][0];
          const eB = segs[s][1];

          let ax, ay, bx, by;
          if (eA === 0) { ax = x0 + safeInterp(iso, v0, v1) * cellW; ay = y0; }
          else if (eA === 1) { ax = x1; ay = y0 + safeInterp(iso, v1, v2) * cellH; }
          else if (eA === 2) { ax = x0 + safeInterp(iso, v3, v2) * cellW; ay = y1; }
          else { ax = x0; ay = y0 + safeInterp(iso, v0, v3) * cellH; }

          if (eB === 0) { bx = x0 + safeInterp(iso, v0, v1) * cellW; by = y0; }
          else if (eB === 1) { bx = x1; by = y0 + safeInterp(iso, v1, v2) * cellH; }
          else if (eB === 2) { bx = x0 + safeInterp(iso, v3, v2) * cellW; by = y1; }
          else { bx = x0; by = y0 + safeInterp(iso, v0, v3) * cellH; }

          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
        }
      }
    }

    ctx.strokeStyle = `rgba(214, 215, 220, ${alpha})`;
    ctx.lineWidth = baseLW * lw;
    ctx.stroke();
  }

  ctx.restore();
}

// =========================================================================
// 4. PHYSICS SYSTEMS (Hoodie Drawstrings, Painterly Smoke, Ash & Dust)
// =========================================================================
class Drawstring {
  constructor(numNodes, segLen, phase, naturalCurveX) {
    this.nodes = [];
    this.segLen = segLen;
    this.phase = phase;
    this.naturalCurveX = naturalCurveX;
    this.initialized = false;
    for (let i = 0; i < numNodes; i++) {
      this.nodes.push({ x: 0, y: i * segLen, ox: 0, oy: i * segLen });
    }
  }

  update(anchorX, anchorY, windForce, t, dt) {
    const n = this.nodes;
    if (!this.initialized) {
      for (let i = 0; i < n.length; i++) {
        const x = anchorX + Math.sin(i * 0.7 + this.phase) * 0.012 + this.naturalCurveX * i * 0.004;
        const y = anchorY + i * this.segLen;
        n[i].x = n[i].ox = x;
        n[i].y = n[i].oy = y;
      }
      this.initialized = true;
    }

    n[0].x = anchorX;
    n[0].y = anchorY;

    // Normalize integration step around 60fps so physics is framerate-independent
    const stepScale = Math.min(1.6, dt * 60);
    const damping = Math.pow(0.89, stepScale);

    for (let i = 1; i < n.length; i++) {
      const node = n[i];
      const vx = (node.x - node.ox) * damping;
      const vy = (node.y - node.oy) * damping;
      node.ox = node.x;
      node.oy = node.y;

      const wave = Math.sin(t * 2.55 + this.phase - i * 0.62) * 0.00052
                 + Math.sin(t * 4.8 + this.phase * 1.4 - i * 0.85) * 0.00022;
      const fx = (windForce * 0.00125 + wave + this.naturalCurveX * 0.00028) * stepScale;
      const fy = 0.0038 * stepScale;

      node.x += vx + fx;
      node.y += vy + fy;
    }

    // Iterative distance constraints
    for (let iter = 0; iter < 6; iter++) {
      n[0].x = anchorX;
      n[0].y = anchorY;
      for (let i = 1; i < n.length; i++) {
        const prev = n[i - 1];
        const curr = n[i];
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        const diff = (dist - this.segLen) / dist;
        if (i === 1) {
          curr.x -= dx * diff;
          curr.y -= dy * diff;
        } else {
          prev.x += dx * diff * 0.35;
          prev.y += dy * diff * 0.35;
          curr.x -= dx * diff * 0.65;
          curr.y -= dy * diff * 0.65;
        }
      }
    }
  }

  draw(ctx, scale) {
    const n = this.nodes;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const traceCord = () => {
      ctx.beginPath();
      ctx.moveTo(n[0].x * scale, n[0].y * scale);
      for (let i = 1; i < n.length - 1; i++) {
        const mx = ((n[i].x + n[i + 1].x) * 0.5) * scale;
        const my = ((n[i].y + n[i + 1].y) * 0.5) * scale;
        ctx.quadraticCurveTo(n[i].x * scale, n[i].y * scale, mx, my);
      }
      const last = n[n.length - 1];
      ctx.lineTo(last.x * scale, last.y * scale);
    };

    // Subtle cast shadow onto hoodie
    ctx.save();
    ctx.translate(scale * 0.006, scale * 0.006);
    traceCord();
    ctx.strokeStyle = 'rgba(5, 5, 7, 0.55)';
    ctx.lineWidth = scale * 0.028;
    ctx.stroke();
    ctx.restore();

    // Thick dark ink outline (#09090b)
    traceCord();
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = scale * 0.031;
    ctx.stroke();

    // Main light-grey cord (#a6a5ab)
    traceCord();
    ctx.strokeStyle = '#a6a5ab';
    ctx.lineWidth = scale * 0.017;
    ctx.stroke();

    // Subtle top-edge cord highlight
    traceCord();
    ctx.strokeStyle = 'rgba(225, 226, 232, 0.45)';
    ctx.lineWidth = scale * 0.0055;
    ctx.stroke();

    // Detailed metallic/plastic aglet tip aligned with final segment
    const prev = n[n.length - 2];
    const tip = n[n.length - 1];
    const angle = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    ctx.save();
    ctx.translate(tip.x * scale, tip.y * scale);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.roundRect(-scale * 0.006, -scale * 0.009, scale * 0.024, scale * 0.018, scale * 0.006);
    ctx.fillStyle = '#8b8a92';
    ctx.fill();
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = scale * 0.006;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }
}

const leftString = new Drawstring(8, 0.043, 0.3, -0.45);
const rightString = new Drawstring(9, 0.044, 2.25, 0.35);

// Smoke plume, ash sparks & ambient dust
const smokePuffs = [];
const ashMotes = [];
const dustSpecks = [];

function createSmokePuff(initialAge = 0) {
  return {
    age: initialAge,
    speed: 0.16 + Math.random() * 0.042,
    spriteIdx: Math.floor(Math.random() * 5),
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.58,
    driftPhase: Math.random() * Math.PI * 2,
    driftAmp: 0.022 + Math.random() * 0.032,
    scaleMult: 0.80 + Math.random() * 0.48,
    density: 0.38 + Math.random() * 0.20
  };
}

function initParticles() {
  smokePuffs.length = 0;
  for (let i = 0; i < 74; i++) {
    smokePuffs.push(createSmokePuff(i / 74));
  }

  ashMotes.length = 0;
  for (let i = 0; i < 20; i++) {
    ashMotes.push({
      x: -0.35 - Math.random() * 0.16,
      y: 0.12 - Math.random() * 0.85,
      vx: -0.02 - Math.random() * 0.04,
      vy: -0.075 - Math.random() * 0.12,
      size: 0.0026 + Math.random() * 0.0045,
      life: Math.random(),
      ember: Math.random() < 0.38,
      phase: Math.random() * Math.PI * 2
    });
  }

  dustSpecks.length = 0;
  for (let i = 0; i < 38; i++) {
    dustSpecks.push({
      x: Math.random(),
      y: Math.random(),
      z: 0.2 + Math.random() * 0.9,
      r: 0.75 + Math.random() * 1.75,
      vx: -0.0055 - Math.random() * 0.011,
      vy: -0.0025 + Math.random() * 0.005,
      alpha: 0.10 + Math.random() * 0.24,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function updateAndDrawSmoke(ctx, dt, t, tipX, tipY, scale, windGust, emberPulse) {
  ctx.save();

  for (let i = 0; i < smokePuffs.length; i++) {
    const p = smokePuffs[i];
    p.age += dt * p.speed;
    p.rot += dt * p.rotSpeed;
    if (p.age >= 1.0) {
      smokePuffs[i] = createSmokePuff(0);
    }
  }

  // Oldest first so fresh dense plume layers naturally on top
  smokePuffs.sort((a, b) => b.age - a.age);

  const getPlumeCenter = (age) => {
    const curveX = -Math.sin(age * Math.PI * 0.84) * 0.155
                   - age * 0.095
                   + Math.sin(age * 6.4 - t * 2.35) * (0.020 + age * 0.036)
                   + windGust * age * 0.052;
    const riseY = -age * 1.22;
    return { x: tipX + curveX, y: tipY + riseY };
  };

  // 1. Painterly gritty smoke puff sprites
  for (let i = 0; i < smokePuffs.length; i++) {
    const p = smokePuffs[i];
    const pos = getPlumeCenter(p.age);
    const wobble = Math.sin(t * 2.0 + p.driftPhase + p.age * 4.8) * p.driftAmp * p.age;
    const px = (pos.x + wobble) * scale;
    const py = pos.y * scale;

    const baseR = (0.025 + Math.pow(p.age, 0.70) * 0.215) * p.scaleMult * scale;
    const sprite = smokeSprites[p.spriteIdx];
    if (!sprite) continue;

    const fadeIn = Math.min(1, p.age * 11);
    const fadeOut = p.age > 0.86 ? (1 - (p.age - 0.86) / 0.14) : 1;
    const alpha = fadeIn * fadeOut * p.density;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(p.rot);
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, -baseR, -baseR, baseR * 2, baseR * 2);

    // Warm orange ember illumination on lower smoke puffs near the cigarette tip
    if (p.age < 0.24 && emberSmokeSprite) {
      const glowFactor = (1 - p.age / 0.24) * (0.38 + emberPulse * 0.55);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = glowFactor * fadeIn;
      ctx.drawImage(emberSmokeSprite, -baseR * 1.15, -baseR * 1.15, baseR * 2.3, baseR * 2.3);
    }
    ctx.restore();
  }

  // 2. Wispy painterly curling ribbons inside the smoke column
  ctx.save();
  ctx.lineCap = 'round';
  for (let w = 0; w < 3; w++) {
    ctx.beginPath();
    const phase = w * 2.15;
    for (let step = 0; step <= 28; step++) {
      const age = step / 28;
      const pos = getPlumeCenter(age);
      const curl = Math.sin(age * 10.5 - t * 3.1 + phase) * (0.014 + age * 0.050);
      const sx = (pos.x + curl) * scale;
      const sy = pos.y * scale;
      if (step === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    const grad = ctx.createLinearGradient(tipX * scale, tipY * scale, tipX * scale, (tipY - 1.15) * scale);
    grad.addColorStop(0, `rgba(255, 190, 145, ${0.32 + emberPulse * 0.22})`);
    grad.addColorStop(0.14, 'rgba(210, 212, 220, 0.36)');
    grad.addColorStop(0.60, 'rgba(175, 178, 186, 0.16)');
    grad.addColorStop(1, 'rgba(140, 142, 150, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = scale * (0.0075 + w * 0.0035);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Drifting tiny ash & ember motes
  for (let i = 0; i < ashMotes.length; i++) {
    const m = ashMotes[i];
    m.life += dt * 0.27;
    m.x += (m.vx + Math.sin(t * 2.4 + m.phase) * 0.028 + windGust * 0.04) * dt;
    m.y += m.vy * dt;

    if (m.life >= 1) {
      m.life = 0;
      m.x = tipX + (Math.random() - 0.5) * 0.022;
      m.y = tipY + (Math.random() - 0.5) * 0.022;
      m.vx = -0.02 - Math.random() * 0.048;
      m.vy = -0.08 - Math.random() * 0.13;
      m.ember = Math.random() < 0.40;
    }

    const a = Math.sin(m.life * Math.PI);
    ctx.beginPath();
    ctx.arc(m.x * scale, m.y * scale, m.size * scale, 0, Math.PI * 2);
    if (m.ember && m.life < 0.48) {
      ctx.fillStyle = `rgba(255, 138, 54, ${a * (0.7 + emberPulse * 0.3)})`;
    } else {
      ctx.fillStyle = `rgba(206, 208, 216, ${a * 0.42})`;
    }
    ctx.fill();
  }

  ctx.restore();
}

// =========================================================================
// 5. ARTICULATED WIND-DRIVEN HAIR LOCK RENDERER (Zero Seam/Gap Design)
// =========================================================================
function drawHairLock(ctx, scale, cfg, t, windStrength, emberPulse = 0) {
  const {
    base1, base2, ctrl1, ctrl2, tip,
    phase, flex, baseColor, highlightColor,
    rimSide = -1, hatchCount = 1, outlineWidth = 0.0112,
    emberLit = false
  } = cfg;

  // Multi-frequency wind gust bending control points & tip while keeping roots firmly tucked
  const wave1 = Math.sin(t * 2.45 + phase);
  const wave2 = Math.sin(t * 5.10 + phase * 1.73) * 0.38;
  const wave3 = Math.cos(t * 1.35 + phase * 0.6) * 0.25;
  const flutter = (wave1 + wave2 + wave3) * 0.0145 * flex;
  const gustOffset = windStrength * 0.025 * flex;

  const dxTip = gustOffset + flutter;
  const dyTip = Math.cos(t * 2.75 + phase) * 0.0075 * flex - Math.abs(gustOffset) * 0.18;

  const b1x = base1[0] * scale, b1y = base1[1] * scale;
  const b2x = base2[0] * scale, b2y = base2[1] * scale;
  const c1x = (ctrl1[0] + dxTip * 0.46) * scale, c1y = (ctrl1[1] + dyTip * 0.46) * scale;
  const c2x = (ctrl2[0] + dxTip * 0.46) * scale, c2y = (ctrl2[1] + dyTip * 0.46) * scale;
  const tx = (tip[0] + dxTip) * scale, ty = (tip[1] + dyTip) * scale;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(b1x, b1y);
  ctx.quadraticCurveTo(c1x, c1y, tx, ty);
  ctx.quadraticCurveTo(c2x, c2y, b2x, b2y);
  ctx.closePath();

  // Rich charcoal-forest-green gradient along lock
  const midBX = (b1x + b2x) * 0.5;
  const midBY = (b1y + b2y) * 0.5;
  const grad = ctx.createLinearGradient(midBX, midBY, tx, ty);
  grad.addColorStop(0, baseColor);
  grad.addColorStop(0.68, baseColor);
  grad.addColorStop(1, highlightColor || '#343e3b');
  ctx.fillStyle = grad;
  ctx.fill();

  // Clipped rim highlight, subtle warm ember bounce (if near cigarette), and ink strand lines
  ctx.save();
  ctx.clip();

  if (highlightColor) {
    ctx.beginPath();
    if (rimSide < 0) {
      ctx.moveTo(b1x, b1y);
      ctx.quadraticCurveTo(c1x, c1y, tx, ty);
    } else {
      ctx.moveTo(b2x, b2y);
      ctx.quadraticCurveTo(c2x, c2y, tx, ty);
    }
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = scale * 0.0115;
    ctx.globalAlpha = 0.56;
    ctx.stroke();
  }

  // Warm orange-red bounce light on left lower cheek hair strands nearest the cigarette ember
  if (emberLit) {
    const eGrad = ctx.createRadialGradient(-0.31 * scale, 0.14 * scale, 0.01 * scale, -0.31 * scale, 0.14 * scale, 0.22 * scale);
    eGrad.addColorStop(0, `rgba(255, 118, 46, ${0.20 + emberPulse * 0.26})`);
    eGrad.addColorStop(1, 'rgba(255, 85, 30, 0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = eGrad;
    ctx.fillRect(-0.55 * scale, -0.15 * scale, 0.45 * scale, 0.45 * scale);
  }

  // Delicate internal ink hatch lines
  ctx.globalAlpha = 0.46;
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.004;
  for (let h = 0; h < hatchCount; h++) {
    const f = (h + 1) / (hatchCount + 1);
    const sx = lerp(b1x, b2x, f);
    const sy = lerp(b1y, b2y, f);
    const cx = lerp(c1x, c2x, f);
    const cy = lerp(c1y, c2y, f);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, lerp(cx, tx, 0.66), lerp(cy, ty, 0.66));
    ctx.stroke();
  }
  ctx.restore();

  // Bold expressive outer ink contour (#09090b)
  ctx.beginPath();
  ctx.moveTo(b1x, b1y);
  ctx.quadraticCurveTo(c1x, c1y, tx, ty);
  ctx.quadraticCurveTo(c2x, c2y, b2x, b2y);
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * outlineWidth;
  ctx.stroke();

  ctx.restore();
}

// =========================================================================
// 6. HAIR LOCK DEFINITIONS (Deeply Tucked Roots, Multi-Layer Silhouette)
// =========================================================================
const BACK_HAIR_LOCKS = [
  // Far left shaggy lower locks
  { base1: [-0.15, -0.06], base2: [-0.10, 0.16], ctrl1: [-0.35, 0.04], ctrl2: [-0.30, 0.19], tip: [-0.47, 0.19], phase: 0.4, flex: 1.35, baseColor: '#161c1a', highlightColor: '#27312e', rimSide: -1, hatchCount: 2, emberLit: true },
  { base1: [-0.18, -0.20], base2: [-0.14, 0.03], ctrl1: [-0.38, -0.12], ctrl2: [-0.35, 0.05], tip: [-0.51, 0.01], phase: 1.1, flex: 1.45, baseColor: '#1d2321', highlightColor: '#2d3734', rimSide: -1, hatchCount: 2, emberLit: true },
  { base1: [-0.12, 0.08], base2: [-0.04, 0.23], ctrl1: [-0.27, 0.19], ctrl2: [-0.19, 0.27], tip: [-0.33, 0.28], phase: 2.0, flex: 1.18, baseColor: '#131716', highlightColor: '#222b28', rimSide: -1, hatchCount: 1, emberLit: true },
  // Far right shaggy back locks behind jaw & shoulders
  { base1: [0.16, -0.14], base2: [0.22, 0.08], ctrl1: [0.40, -0.05], ctrl2: [0.40, 0.11], tip: [0.52, 0.09], phase: 1.6, flex: 1.35, baseColor: '#1a201e', highlightColor: '#2c3633', rimSide: 1, hatchCount: 2 },
  { base1: [0.15, 0.03], base2: [0.18, 0.23], ctrl1: [0.36, 0.12], ctrl2: [0.34, 0.24], tip: [0.46, 0.24], phase: 2.5, flex: 1.28, baseColor: '#151a18', highlightColor: '#252e2b', rimSide: 1, hatchCount: 2 },
  { base1: [0.10, 0.14], base2: [0.15, 0.29], ctrl1: [0.28, 0.22], ctrl2: [0.26, 0.31], tip: [0.37, 0.34], phase: 3.1, flex: 1.12, baseColor: '#131716', highlightColor: '#212926', rimSide: 1, hatchCount: 1 }
];

const SIDE_HAIR_LOCKS = [
  // Viewer's left cheek-framing locks (picking up subtle warm ember glow)
  { base1: [-0.28, -0.25], base2: [-0.20, -0.10], ctrl1: [-0.37, -0.08], ctrl2: [-0.27, 0.02], tip: [-0.37, 0.11], phase: 0.7, flex: 1.18, baseColor: '#232a28', highlightColor: '#343e3b', rimSide: -1, hatchCount: 2, emberLit: true },
  { base1: [-0.24, -0.16], base2: [-0.17, -0.03], ctrl1: [-0.30, 0.02], ctrl2: [-0.22, 0.10], tip: [-0.26, 0.18], phase: 1.9, flex: 0.96, baseColor: '#1e2523', highlightColor: '#2f3936', rimSide: -1, hatchCount: 1, emberLit: true },
  // Viewer's right cheek & ear-area jagged locks
  { base1: [0.20, -0.21], base2: [0.31, -0.08], ctrl1: [0.27, -0.02], ctrl2: [0.36, 0.06], tip: [0.29, 0.20], phase: 2.2, flex: 1.06, baseColor: '#232a28', highlightColor: '#343e3b', rimSide: 1, hatchCount: 2 },
  { base1: [0.24, -0.18], base2: [0.34, -0.03], ctrl1: [0.39, -0.04], ctrl2: [0.44, 0.08], tip: [0.44, 0.16], phase: 3.4, flex: 1.25, baseColor: '#1f2624', highlightColor: '#313b38', rimSide: 1, hatchCount: 2 },
  { base1: [0.17, -0.14], base2: [0.25, 0.01], ctrl1: [0.22, 0.05], ctrl2: [0.26, 0.14], tip: [0.19, 0.25], phase: 1.3, flex: 0.90, baseColor: '#1c2220', highlightColor: '#2c3633', rimSide: 1, hatchCount: 1 }
];

const FRONT_BANG_LOCKS = [
  // Deeply tucked beneath the headband so zero gap ever appears during wind sway
  { base1: [-0.29, -0.29], base2: [-0.18, -0.27], ctrl1: [-0.30, -0.15], ctrl2: [-0.21, -0.14], tip: [-0.27, -0.04], phase: 0.5, flex: 0.94, baseColor: '#232a28', highlightColor: '#343e3b', rimSide: -1, hatchCount: 1 },
  { base1: [-0.20, -0.28], base2: [-0.09, -0.26], ctrl1: [-0.21, -0.16], ctrl2: [-0.13, -0.15], tip: [-0.18, -0.08], phase: 1.4, flex: 0.84, baseColor: '#252d2a', highlightColor: '#36413e', rimSide: -1, hatchCount: 1 },
  { base1: [-0.10, -0.26], base2: [0.02, -0.24], ctrl1: [-0.09, -0.15], ctrl2: [-0.02, -0.14], tip: [-0.07, -0.07], phase: 2.3, flex: 0.80, baseColor: '#232a28', highlightColor: '#343e3b', rimSide: -1, hatchCount: 1 },
  { base1: [0.01, -0.24], base2: [0.13, -0.22], ctrl1: [0.04, -0.13], ctrl2: [0.11, -0.12], tip: [0.06, -0.06], phase: 3.0, flex: 0.78, baseColor: '#242b29', highlightColor: '#35403d', rimSide: 1, hatchCount: 1 },
  { base1: [0.11, -0.22], base2: [0.25, -0.18], ctrl1: [0.16, -0.10], ctrl2: [0.23, -0.08], tip: [0.20, -0.01], phase: 0.9, flex: 0.92, baseColor: '#232a28', highlightColor: '#343e3b', rimSide: 1, hatchCount: 2 }
];

const CROWN_HAIR_LOCKS = [
  // Left crown spikes
  { base1: [-0.27, -0.31], base2: [-0.15, -0.37], ctrl1: [-0.39, -0.34], ctrl2: [-0.30, -0.40], tip: [-0.47, -0.39], phase: 0.3, flex: 1.36, baseColor: '#232a28', highlightColor: '#343e3b', rimSide: -1, hatchCount: 1 },
  { base1: [-0.23, -0.34], base2: [-0.07, -0.41], ctrl1: [-0.30, -0.44], ctrl2: [-0.18, -0.48], tip: [-0.35, -0.50], phase: 1.2, flex: 1.32, baseColor: '#252c2a', highlightColor: '#37423f', rimSide: -1, hatchCount: 2 },
  // Top central shaggy spikes
  { base1: [-0.14, -0.38], base2: [0.04, -0.41], ctrl1: [-0.12, -0.50], ctrl2: [-0.02, -0.51], tip: [-0.11, -0.57], phase: 2.1, flex: 1.25, baseColor: '#262e2b', highlightColor: '#384340', rimSide: -1, hatchCount: 2 },
  { base1: [-0.02, -0.39], base2: [0.16, -0.37], ctrl1: [0.05, -0.50], ctrl2: [0.14, -0.49], tip: [0.11, -0.56], phase: 2.9, flex: 1.28, baseColor: '#242c29', highlightColor: '#36413e', rimSide: 1, hatchCount: 2 },
  // Right crown spikes flaring outward
  { base1: [0.08, -0.37], base2: [0.26, -0.32], ctrl1: [0.22, -0.47], ctrl2: [0.32, -0.43], tip: [0.37, -0.48], phase: 0.8, flex: 1.40, baseColor: '#232a28', highlightColor: '#343e3b', rimSide: 1, hatchCount: 2 },
  { base1: [0.18, -0.33], base2: [0.31, -0.23], ctrl1: [0.34, -0.36], ctrl2: [0.40, -0.28], tip: [0.47, -0.33], phase: 1.8, flex: 1.44, baseColor: '#202725', highlightColor: '#323c39', rimSide: 1, hatchCount: 2 },
  { base1: [0.23, -0.25], base2: [0.32, -0.16], ctrl1: [0.37, -0.24], ctrl2: [0.41, -0.18], tip: [0.48, -0.19], phase: 3.6, flex: 1.34, baseColor: '#1d2422', highlightColor: '#2e3835', rimSide: 1, hatchCount: 1 }
];

// =========================================================================
// 7. CHARACTER LAYER RENDERERS (Hoodie, Neck, Face, Cigarette, Headband)
// =========================================================================

/**
 * Draws the slouched dark charcoal-black pullover hoodie (#161519 base, #0d0c10 folds, #25232b rim highlights)
 */
function drawHoodie(ctx, scale, breath) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const bY = -breath * 0.011;
  const bW = 1 + breath * 0.011;

  ctx.translate(0, bY * scale);
  ctx.scale(bW, 1);

  // Main oversized slouched hoodie torso
  ctx.beginPath();
  ctx.moveTo(-0.36 * scale, 0.78 * scale);
  ctx.bezierCurveTo(-0.33 * scale, 0.49 * scale, -0.24 * scale, 0.34 * scale, -0.13 * scale, 0.25 * scale);
  ctx.lineTo(0.24 * scale, 0.23 * scale);
  ctx.bezierCurveTo(0.39 * scale, 0.30 * scale, 0.50 * scale, 0.48 * scale, 0.56 * scale, 0.78 * scale);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(-0.26 * scale, 0.22 * scale, 0.46 * scale, 0.72 * scale);
  bodyGrad.addColorStop(0, '#1e1c23');
  bodyGrad.addColorStop(0.42, '#161519');
  bodyGrad.addColorStop(1, '#0d0c10');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Clipped cel-shading, subtle rim highlights, fabric grain & ink folds
  ctx.save();
  ctx.clip();

  if (fabricPattern) {
    ctx.fillStyle = fabricPattern;
    ctx.fillRect(-0.6 * scale, 0.15 * scale, 1.3 * scale, 0.75 * scale);
  }

  // Subtle shoulder & upper chest rim highlight (#25232b)
  ctx.beginPath();
  ctx.moveTo(-0.20 * scale, 0.38 * scale);
  ctx.quadraticCurveTo(0.04 * scale, 0.44 * scale, 0.25 * scale, 0.33 * scale);
  ctx.quadraticCurveTo(0.11 * scale, 0.52 * scale, -0.24 * scale, 0.56 * scale);
  ctx.closePath();
  ctx.fillStyle = 'rgba(37, 35, 43, 0.65)';
  ctx.fill();

  // Right shoulder rim light
  ctx.beginPath();
  ctx.moveTo(0.23 * scale, 0.25 * scale);
  ctx.bezierCurveTo(0.35 * scale, 0.31 * scale, 0.44 * scale, 0.45 * scale, 0.49 * scale, 0.62 * scale);
  ctx.strokeStyle = '#25232b';
  ctx.lineWidth = scale * 0.022;
  ctx.stroke();

  // Deep sleeve/armpit fold shadow (#0d0c10)
  ctx.beginPath();
  ctx.moveTo(0.26 * scale, 0.36 * scale);
  ctx.quadraticCurveTo(0.34 * scale, 0.52 * scale, 0.32 * scale, 0.78 * scale);
  ctx.lineTo(0.43 * scale, 0.78 * scale);
  ctx.quadraticCurveTo(0.41 * scale, 0.50 * scale, 0.30 * scale, 0.32 * scale);
  ctx.closePath();
  ctx.fillStyle = '#0d0c10';
  ctx.fill();

  // Expressive hand-inked fabric crease lines
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.0085;
  ctx.beginPath();
  ctx.moveTo(-0.22 * scale, 0.45 * scale);
  ctx.quadraticCurveTo(-0.04 * scale, 0.48 * scale, 0.13 * scale, 0.43 * scale);
  ctx.moveTo(0.24 * scale, 0.34 * scale);
  ctx.quadraticCurveTo(0.33 * scale, 0.48 * scale, 0.34 * scale, 0.72 * scale);
  ctx.moveTo(0.33 * scale, 0.46 * scale);
  ctx.quadraticCurveTo(0.42 * scale, 0.51 * scale, 0.47 * scale, 0.60 * scale);
  ctx.moveTo(-0.28 * scale, 0.58 * scale);
  ctx.quadraticCurveTo(-0.14 * scale, 0.55 * scale, -0.02 * scale, 0.62 * scale);
  ctx.stroke();

  // Subtle crosshatch shading in deep shadow pocket
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = scale * 0.003;
  for (let i = 0; i < 6; i++) {
    const hx = (0.28 + i * 0.015) * scale;
    ctx.beginPath();
    ctx.moveTo(hx, 0.38 * scale);
    ctx.lineTo(hx + 0.03 * scale, 0.47 * scale);
    ctx.stroke();
  }
  ctx.restore();

  // Bold outer hoodie ink contour
  ctx.beginPath();
  ctx.moveTo(-0.36 * scale, 0.78 * scale);
  ctx.bezierCurveTo(-0.33 * scale, 0.49 * scale, -0.24 * scale, 0.34 * scale, -0.13 * scale, 0.25 * scale);
  ctx.moveTo(0.24 * scale, 0.23 * scale);
  ctx.bezierCurveTo(0.39 * scale, 0.30 * scale, 0.50 * scale, 0.48 * scale, 0.56 * scale, 0.78 * scale);
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.013;
  ctx.stroke();

  // Bunched-up layered hood collar gathered around neck
  ctx.beginPath();
  ctx.moveTo(-0.17 * scale, 0.28 * scale);
  ctx.bezierCurveTo(-0.18 * scale, 0.20 * scale, -0.06 * scale, 0.17 * scale, 0.08 * scale, 0.17 * scale);
  ctx.bezierCurveTo(0.22 * scale, 0.17 * scale, 0.32 * scale, 0.21 * scale, 0.30 * scale, 0.29 * scale);
  ctx.bezierCurveTo(0.26 * scale, 0.38 * scale, 0.09 * scale, 0.42 * scale, -0.08 * scale, 0.40 * scale);
  ctx.bezierCurveTo(-0.19 * scale, 0.39 * scale, -0.22 * scale, 0.34 * scale, -0.17 * scale, 0.28 * scale);
  ctx.closePath();

  const collarGrad = ctx.createLinearGradient(-0.16 * scale, 0.20 * scale, 0.26 * scale, 0.40 * scale);
  collarGrad.addColorStop(0, '#25232b');
  collarGrad.addColorStop(0.52, '#161519');
  collarGrad.addColorStop(1, '#0d0c10');
  ctx.fillStyle = collarGrad;
  ctx.fill();
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.012;
  ctx.stroke();

  // Inner hood collar folds
  ctx.beginPath();
  ctx.moveTo(-0.13 * scale, 0.33 * scale);
  ctx.quadraticCurveTo(0.04 * scale, 0.37 * scale, 0.23 * scale, 0.29 * scale);
  ctx.moveTo(-0.10 * scale, 0.27 * scale);
  ctx.quadraticCurveTo(0.05 * scale, 0.31 * scale, 0.21 * scale, 0.24 * scale);
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.008;
  ctx.stroke();

  // Small dark eyelets where drawstrings emerge
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(-0.042 * scale, 0.355 * scale, scale * 0.010, 0, Math.PI * 2);
  ctx.arc(0.068 * scale, 0.352 * scale, scale * 0.010, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the pale cool-grey neck with deep chin cast shadow & sketchy ink hatching
 */
function drawNeck(ctx, scale) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-0.08 * scale, 0.15 * scale);
  ctx.lineTo(0.12 * scale, 0.13 * scale);
  ctx.quadraticCurveTo(0.13 * scale, 0.24 * scale, 0.10 * scale, 0.295 * scale);
  ctx.quadraticCurveTo(0.01 * scale, 0.32 * scale, -0.085 * scale, 0.285 * scale);
  ctx.closePath();

  const neckGrad = ctx.createLinearGradient(0, 0.14 * scale, 0, 0.31 * scale);
  neckGrad.addColorStop(0, '#6b6c73');
  neckGrad.addColorStop(0.55, '#b4b5ba');
  neckGrad.addColorStop(1, '#8d8e96');
  ctx.fillStyle = neckGrad;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Deep shadow under jaw (#6b6c73 / dark multiply)
  ctx.beginPath();
  ctx.ellipse(0.01 * scale, 0.175 * scale, 0.15 * scale, 0.075 * scale, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(26, 27, 32, 0.72)';
  ctx.fill();

  // Sketchy ink hatch lines
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.0042;
  for (let i = 0; i < 5; i++) {
    const nx = (-0.052 + i * 0.032) * scale;
    ctx.beginPath();
    ctx.moveTo(nx, 0.20 * scale);
    ctx.lineTo(nx - 0.01 * scale, 0.265 * scale);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.011;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the pale ashy-grey face, heavy-lidded eyes with realistic blinking & saccades,
 * tired cheek lines, triangular nasal notch, and wide clenched gritted-teeth grimace
 */
function drawFaceAndFeatures(ctx, scale, blinkAmount, emberPulse, eyeOffsetX, eyeOffsetY) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. FACE SILHOUETTE (#b4b5ba base, #8d8e96 jaw shading, #6b6c73 deep shadow)
  ctx.beginPath();
  ctx.moveTo(-0.245 * scale, -0.18 * scale);
  ctx.bezierCurveTo(-0.265 * scale, -0.02 * scale, -0.23 * scale, 0.13 * scale, -0.105 * scale, 0.205 * scale);
  ctx.bezierCurveTo(-0.01 * scale, 0.245 * scale, 0.135 * scale, 0.215 * scale, 0.22 * scale, 0.105 * scale);
  ctx.bezierCurveTo(0.275 * scale, 0.02 * scale, 0.27 * scale, -0.11 * scale, 0.23 * scale, -0.22 * scale);
  ctx.bezierCurveTo(0.12 * scale, -0.29 * scale, -0.14 * scale, -0.29 * scale, -0.245 * scale, -0.18 * scale);
  ctx.closePath();

  const skinGrad = ctx.createRadialGradient(-0.04 * scale, -0.02 * scale, 0.04 * scale, 0.02 * scale, 0.02 * scale, 0.34 * scale);
  skinGrad.addColorStop(0, '#bcbdc2');
  skinGrad.addColorStop(0.65, '#b4b5ba');
  skinGrad.addColorStop(1, '#8d8e96');
  ctx.fillStyle = skinGrad;
  ctx.fill();

  // Clipped cel-shading & dynamic cigarette ember bounce light
  ctx.save();
  ctx.clip();

  // Deep shadow under headband & bangs (#6b6c73)
  const browShadow = ctx.createLinearGradient(0, -0.25 * scale, 0, -0.10 * scale);
  browShadow.addColorStop(0, 'rgba(65, 66, 74, 0.62)');
  browShadow.addColorStop(1, 'rgba(107, 108, 115, 0)');
  ctx.fillStyle = browShadow;
  ctx.fillRect(-0.32 * scale, -0.32 * scale, 0.65 * scale, 0.22 * scale);

  // Right cheek & jaw contour shading (#8d8e96)
  ctx.beginPath();
  ctx.ellipse(0.21 * scale, 0.09 * scale, 0.14 * scale, 0.16 * scale, 0.25, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(107, 108, 115, 0.36)';
  ctx.fill();

  // Warm radial orange-red bounce light from cigarette ember onto left cheek & jaw
  const bounceAlpha = 0.14 + emberPulse * 0.22;
  const bounceGrad = ctx.createRadialGradient(-0.27 * scale, 0.14 * scale, 0.01 * scale, -0.21 * scale, 0.14 * scale, 0.25 * scale);
  bounceGrad.addColorStop(0, `rgba(255, 115, 42, ${bounceAlpha})`);
  bounceGrad.addColorStop(0.55, `rgba(255, 86, 32, ${bounceAlpha * 0.36})`);
  bounceGrad.addColorStop(1, 'rgba(255, 86, 32, 0)');
  ctx.fillStyle = bounceGrad;
  ctx.fillRect(-0.35 * scale, -0.06 * scale, 0.44 * scale, 0.36 * scale);

  ctx.restore();

  // Bold dark ink outline (#09090b)
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.0125;
  ctx.stroke();

  // 2. LARGE OVAL HEAVY-LIDDED EYES (Clean clip path, zero eyelid glitching)
  const drawEye = (cx, cy, rx, ry, lidAngle, basePupilX) => {
    ctx.save();
    ctx.translate(cx * scale, cy * scale);

    const traceEye = () => {
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * scale, ry * scale, 0.04, 0, Math.PI * 2);
    };

    // Muted tired/bloodshot pinkish-red sclera (#c96a7c -> #a84e60 near lid)
    traceEye();
    const pinkGrad = ctx.createLinearGradient(0, -ry * scale, 0, ry * scale);
    pinkGrad.addColorStop(0, '#9a4354');
    pinkGrad.addColorStop(0.45, '#a84e60');
    pinkGrad.addColorStop(0.75, '#c96a7c');
    pinkGrad.addColorStop(1, '#d17586');
    ctx.fillStyle = pinkGrad;
    ctx.fill();

    // Clip everything inside the eye socket
    ctx.save();
    traceEye();
    ctx.clip();

    // Smooth eyelid drop during lazy blink (0 = heavy-lidded half-closed, 1 = fully closed)
    const lidY = (-0.01 + blinkAmount * 1.15) * ry * scale;

    // Small dark black pupil looking slightly left with natural micro-saccades
    const px = (basePupilX + eyeOffsetX) * rx * scale;
    const py = (0.16 + eyeOffsetY) * ry * scale;
    ctx.beginPath();
    ctx.ellipse(px, py, rx * 0.24 * scale, ry * 0.23 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#09090b';
    ctx.fill();

    // Faint tired specular glint
    ctx.beginPath();
    ctx.arc(px - rx * 0.065 * scale, py + ry * 0.05 * scale, rx * 0.05 * scale, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 224, 230, 0.24)';
    ctx.fill();

    // Droopy dark slate upper eyelid (#303036)
    ctx.save();
    ctx.rotate(lidAngle * (1 - blinkAmount * 0.55));
    ctx.beginPath();
    ctx.rect(-rx * 1.6 * scale, -ry * 1.8 * scale, rx * 3.2 * scale, ry * 1.8 * scale + lidY);
    const lidGrad = ctx.createLinearGradient(0, -ry * scale, 0, lidY);
    lidGrad.addColorStop(0, '#232328');
    lidGrad.addColorStop(0.70, '#303036');
    lidGrad.addColorStop(1, '#26262c');
    ctx.fillStyle = lidGrad;
    ctx.fill();

    // Thick dark lash line
    ctx.beginPath();
    ctx.moveTo(-rx * 1.5 * scale, lidY);
    ctx.lineTo(rx * 1.5 * scale, lidY);
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = scale * 0.0115;
    ctx.stroke();

    // Soft shadow cast by upper lid onto pink sclera
    const castH = ry * 0.24 * scale;
    const castGrad = ctx.createLinearGradient(0, lidY, 0, lidY + castH);
    castGrad.addColorStop(0, 'rgba(18, 10, 14, 0.45)');
    castGrad.addColorStop(1, 'rgba(18, 10, 14, 0)');
    ctx.fillStyle = castGrad;
    ctx.fillRect(-rx * 1.5 * scale, lidY, rx * 3.0 * scale, castH);

    ctx.restore();
    ctx.restore(); // End eye socket clip

    // Crisp dark ink eye socket outline
    traceEye();
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = scale * 0.0115;
    ctx.stroke();

    ctx.restore();
  };

  // Viewer's left eye & right eye
  drawEye(-0.145, -0.025, 0.092, 0.098, 0.14, -0.25);
  drawEye(0.055, -0.018, 0.106, 0.105, 0.10, -0.23);

  // 3. TIRED UNDER-EYE CREASES & SKETCHY STRESS LINES UNDER OUTER RIGHT EYE
  ctx.save();
  ctx.strokeStyle = '#09090b';
  ctx.lineCap = 'round';

  // Left & right tired under-eye bags
  ctx.lineWidth = scale * 0.0052;
  ctx.beginPath();
  ctx.moveTo(-0.20 * scale, 0.082 * scale);
  ctx.quadraticCurveTo(-0.15 * scale, 0.092 * scale, -0.105 * scale, 0.084 * scale);
  ctx.moveTo(0.015 * scale, 0.095 * scale);
  ctx.quadraticCurveTo(0.075 * scale, 0.104 * scale, 0.135 * scale, 0.085 * scale);
  ctx.stroke();

  // 4 short sketchy vertical/angled tired stress lines under outer right eye + cheek hatching
  ctx.lineWidth = scale * 0.0046;
  const stressLines = [
    [0.128, 0.052, 0.134, 0.088],
    [0.150, 0.047, 0.158, 0.086],
    [0.172, 0.048, 0.181, 0.084],
    [0.193, 0.053, 0.201, 0.082],
    [0.130, 0.128, 0.136, 0.166],
    [0.154, 0.125, 0.161, 0.162],
    [0.177, 0.129, 0.183, 0.156]
  ];
  ctx.beginPath();
  for (let i = 0; i < stressLines.length; i++) {
    const s = stressLines[i];
    ctx.moveTo(s[0] * scale, s[1] * scale);
    ctx.lineTo(s[2] * scale, s[3] * scale);
  }
  ctx.stroke();
  ctx.restore();

  // 4. SMALL DARK INVERTED-V / TRIANGULAR SKELETON-STYLE NASAL NOTCH (#0d0d10)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-0.070 * scale, 0.053 * scale);
  ctx.lineTo(-0.045 * scale, 0.087 * scale);
  ctx.lineTo(-0.070 * scale, 0.081 * scale);
  ctx.lineTo(-0.096 * scale, 0.083 * scale);
  ctx.closePath();
  ctx.fillStyle = '#0d0d10';
  ctx.fill();
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.0045;
  ctx.stroke();
  ctx.restore();

  // 5. WIDE CLENCHED GRITTED-TEETH GRIMACE (#82838a grid, #0d0d10 ink lines)
  ctx.save();
  ctx.translate(-0.042 * scale, 0.142 * scale);
  ctx.rotate(0.045);

  const mw = 0.252 * scale;
  const mh = 0.072 * scale;
  const rx = -mw * 0.5;
  const ry = -mh * 0.5;
  const rad = 0.017 * scale;

  const traceMouth = () => {
    ctx.beginPath();
    ctx.moveTo(rx + rad, ry);
    ctx.quadraticCurveTo(0, ry - 0.008 * scale, rx + mw - rad, ry);
    ctx.quadraticCurveTo(rx + mw, ry, rx + mw, ry + rad);
    ctx.lineTo(rx + mw, ry + mh - rad);
    ctx.quadraticCurveTo(rx + mw, ry + mh, rx + mw - rad, ry + mh);
    ctx.quadraticCurveTo(0, ry + mh + 0.007 * scale, rx + rad, ry + mh);
    ctx.quadraticCurveTo(rx, ry + mh, rx, ry + mh - rad);
    ctx.lineTo(rx, ry + rad);
    ctx.quadraticCurveTo(rx, ry, rx + rad, ry);
    ctx.closePath();
  };

  traceMouth();
  const teethGrad = ctx.createLinearGradient(0, ry, 0, ry + mh);
  teethGrad.addColorStop(0, '#6e6f76');
  teethGrad.addColorStop(0.45, '#82838a');
  teethGrad.addColorStop(0.55, '#76777e');
  teethGrad.addColorStop(1, '#63646b');
  ctx.fillStyle = teethGrad;
  ctx.fill();

  ctx.save();
  traceMouth();
  ctx.clip();

  // Warm orange ember bounce on left teeth nearest cigarette
  const teethGlow = ctx.createRadialGradient(rx, 0, 0.004 * scale, rx + 0.02 * scale, 0, 0.115 * scale);
  teethGlow.addColorStop(0, `rgba(255, 118, 45, ${0.22 + emberPulse * 0.26})`);
  teethGlow.addColorStop(1, 'rgba(255, 118, 45, 0)');
  ctx.fillStyle = teethGlow;
  ctx.fillRect(rx, ry - 0.02 * scale, mw, mh + 0.04 * scale);

  // Crisp dark ink horizontal center biting line (#0d0d10)
  ctx.beginPath();
  ctx.moveTo(rx - 0.01 * scale, 0);
  ctx.quadraticCurveTo(0, -0.003 * scale, rx + mw + 0.01 * scale, 0.002 * scale);
  ctx.strokeStyle = '#0d0d10';
  ctx.lineWidth = scale * 0.0076;
  ctx.stroke();

  // 6 vertical tooth division lines
  ctx.lineWidth = scale * 0.0064;
  ctx.beginPath();
  for (let i = 1; i <= 6; i++) {
    const tx = rx + (i / 7) * mw;
    ctx.moveTo(tx, ry - 0.01 * scale);
    ctx.lineTo(tx - 0.0025 * scale, ry + mh + 0.01 * scale);
  }
  ctx.stroke();
  ctx.restore();

  // Outer mouth ink border
  traceMouth();
  ctx.strokeStyle = '#0d0d10';
  ctx.lineWidth = scale * 0.0108;
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

/**
 * Draws the cigarette clenched in the left corner of the mouth + dynamic glowing ember
 * Returns normalized coordinates of the burning tip for the smoke emitter
 */
function drawCigarette(ctx, scale, emberPulse) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const baseX = -0.152;
  const baseY = 0.145;
  const angle = -0.065;
  const totalLen = 0.168;
  const filterLen = 0.052;
  const paperLen = 0.096;
  const thickness = 0.025;

  ctx.translate(baseX * scale, baseY * scale);
  ctx.rotate(angle);

  // 1. Tan-orange filter (#b86e3b)
  ctx.beginPath();
  ctx.rect(-filterLen * scale, -thickness * 0.5 * scale, filterLen * scale, thickness * scale);
  const filterGrad = ctx.createLinearGradient(0, -thickness * 0.5 * scale, 0, thickness * 0.5 * scale);
  filterGrad.addColorStop(0, '#c97c46');
  filterGrad.addColorStop(0.55, '#b86e3b');
  filterGrad.addColorStop(1, '#7e441f');
  ctx.fillStyle = filterGrad;
  ctx.fill();

  // Subtle filter texture speckles
  ctx.fillStyle = 'rgba(70, 32, 10, 0.25)';
  ctx.fillRect(-filterLen * 0.72 * scale, -thickness * 0.22 * scale, scale * 0.006, scale * 0.004);
  ctx.fillRect(-filterLen * 0.38 * scale, thickness * 0.08 * scale, scale * 0.005, scale * 0.004);

  // 2. Off-white slightly rumpled paper shaft (#dcdbd5)
  ctx.beginPath();
  ctx.moveTo(-filterLen * scale, -thickness * 0.5 * scale);
  ctx.lineTo(-(filterLen + paperLen * 0.5) * scale, -thickness * 0.52 * scale);
  ctx.lineTo(-(filterLen + paperLen) * scale, -thickness * 0.47 * scale);
  ctx.lineTo(-(filterLen + paperLen) * scale, thickness * 0.48 * scale);
  ctx.lineTo(-(filterLen + paperLen * 0.45) * scale, thickness * 0.53 * scale);
  ctx.lineTo(-filterLen * scale, thickness * 0.5 * scale);
  ctx.closePath();

  const paperGrad = ctx.createLinearGradient(0, -thickness * 0.5 * scale, 0, thickness * 0.5 * scale);
  paperGrad.addColorStop(0, '#e8e7e1');
  paperGrad.addColorStop(0.62, '#dcdbd5');
  paperGrad.addColorStop(1, '#a8a7a2');
  ctx.fillStyle = paperGrad;
  ctx.fill();

  // 3. Charred dark ash tip (#3a383a) + glowing ember core (#ff5a26 / #ff9e4a)
  const tipStart = -(filterLen + paperLen);
  ctx.beginPath();
  ctx.moveTo(tipStart * scale, -thickness * 0.47 * scale);
  ctx.lineTo(-totalLen * scale, -thickness * 0.38 * scale);
  ctx.quadraticCurveTo(-(totalLen + 0.009) * scale, 0, -totalLen * scale, thickness * 0.38 * scale);
  ctx.lineTo(tipStart * scale, thickness * 0.48 * scale);
  ctx.closePath();

  const emberGrad = ctx.createLinearGradient(tipStart * scale, 0, -(totalLen + 0.007) * scale, 0);
  emberGrad.addColorStop(0, '#3a383a');
  emberGrad.addColorStop(0.32, `rgba(255, 90, 38, ${0.82 + emberPulse * 0.18})`);
  emberGrad.addColorStop(0.72, `rgba(255, 158, 74, ${0.88 + emberPulse * 0.12})`);
  emberGrad.addColorStop(1, '#3a383a');
  ctx.fillStyle = emberGrad;
  ctx.fill();

  // Bold ink outline & filter seam
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.0085;
  ctx.beginPath();
  ctx.moveTo(0, -thickness * 0.5 * scale);
  ctx.lineTo(-totalLen * scale, -thickness * 0.42 * scale);
  ctx.quadraticCurveTo(-(totalLen + 0.009) * scale, 0, -totalLen * scale, thickness * 0.42 * scale);
  ctx.lineTo(0, thickness * 0.5 * scale);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-filterLen * scale, -thickness * 0.5 * scale);
  ctx.lineTo(-filterLen * scale, thickness * 0.5 * scale);
  ctx.lineWidth = scale * 0.006;
  ctx.stroke();

  // Additive warm orange-red ember glow halo
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const glowR = (0.045 + emberPulse * 0.042) * scale;
  const glowGrad = ctx.createRadialGradient(-(totalLen - 0.006) * scale, 0, 0.002 * scale, -(totalLen - 0.006) * scale, 0, glowR);
  glowGrad.addColorStop(0, `rgba(255, 226, 148, ${0.78 + emberPulse * 0.22})`);
  glowGrad.addColorStop(0.35, `rgba(255, 90, 38, ${0.56 + emberPulse * 0.34})`);
  glowGrad.addColorStop(1, 'rgba(255, 58, 16, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(-(totalLen - 0.006) * scale, 0, glowR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();

  return {
    x: baseX - Math.cos(angle) * totalLen,
    y: baseY - Math.sin(angle) * totalLen
  };
}

/**
 * Draws the thick tilted crimson/maroon headband (#731820, #521016 shadows, #8f222c highlight, #d9d8d2 stripe)
 */
function drawHeadband(ctx, scale) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const traceBand = () => {
    ctx.beginPath();
    ctx.moveTo(-0.308 * scale, -0.325 * scale);
    ctx.bezierCurveTo(-0.11 * scale, -0.345 * scale, 0.14 * scale, -0.305 * scale, 0.318 * scale, -0.225 * scale);
    ctx.lineTo(0.298 * scale, -0.142 * scale);
    ctx.bezierCurveTo(0.12 * scale, -0.218 * scale, -0.12 * scale, -0.255 * scale, -0.318 * scale, -0.238 * scale);
    ctx.closePath();
  };

  traceBand();
  const bandGrad = ctx.createLinearGradient(-0.30 * scale, -0.30 * scale, 0.30 * scale, -0.16 * scale);
  bandGrad.addColorStop(0, '#521016');
  bandGrad.addColorStop(0.34, '#8f222c');
  bandGrad.addColorStop(0.72, '#731820');
  bandGrad.addColorStop(1, '#521016');
  ctx.fillStyle = bandGrad;
  ctx.fill();

  ctx.save();
  traceBand();
  ctx.clip();

  // Clean off-white horizontal central stripe (#d9d8d2)
  ctx.beginPath();
  ctx.moveTo(-0.32 * scale, -0.278 * scale);
  ctx.bezierCurveTo(-0.11 * scale, -0.298 * scale, 0.13 * scale, -0.258 * scale, 0.32 * scale, -0.180 * scale);
  ctx.strokeStyle = '#d9d8d2';
  ctx.lineWidth = scale * 0.0225;
  ctx.stroke();

  // Subtle cloth border shadows along stripe edges
  ctx.strokeStyle = 'rgba(20, 8, 12, 0.28)';
  ctx.lineWidth = scale * 0.004;
  ctx.beginPath();
  ctx.moveTo(-0.32 * scale, -0.290 * scale);
  ctx.bezierCurveTo(-0.11 * scale, -0.310 * scale, 0.13 * scale, -0.270 * scale, 0.32 * scale, -0.192 * scale);
  ctx.moveTo(-0.32 * scale, -0.266 * scale);
  ctx.bezierCurveTo(-0.11 * scale, -0.286 * scale, 0.13 * scale, -0.246 * scale, 0.32 * scale, -0.168 * scale);
  ctx.stroke();

  // Cloth tension creases (#521016 / dark ink)
  ctx.strokeStyle = 'rgba(28, 6, 10, 0.50)';
  ctx.lineWidth = scale * 0.0046;
  ctx.beginPath();
  ctx.moveTo(-0.18 * scale, -0.32 * scale);
  ctx.lineTo(-0.14 * scale, -0.25 * scale);
  ctx.moveTo(0.14 * scale, -0.28 * scale);
  ctx.lineTo(0.10 * scale, -0.20 * scale);
  ctx.stroke();

  ctx.restore();

  // Thick dark ink outline (#09090b)
  traceBand();
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.0122;
  ctx.stroke();

  ctx.restore();
}

/**
 * Solid hair crown core above the headband so spikes blend seamlessly with zero background gaps
 */
function drawHairCrownCore(ctx, scale) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-0.312 * scale, -0.30 * scale);
  ctx.bezierCurveTo(-0.31 * scale, -0.44 * scale, -0.15 * scale, -0.48 * scale, 0.02 * scale, -0.47 * scale);
  ctx.bezierCurveTo(0.20 * scale, -0.46 * scale, 0.33 * scale, -0.36 * scale, 0.322 * scale, -0.21 * scale);
  ctx.bezierCurveTo(0.14 * scale, -0.29 * scale, -0.12 * scale, -0.33 * scale, -0.312 * scale, -0.30 * scale);
  ctx.closePath();

  const crownGrad = ctx.createLinearGradient(0, -0.48 * scale, 0, -0.22 * scale);
  crownGrad.addColorStop(0, '#2a3330');
  crownGrad.addColorStop(0.5, '#232a28');
  crownGrad.addColorStop(1, '#161b19');
  ctx.fillStyle = crownGrad;
  ctx.fill();
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = scale * 0.011;
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 8. ATMOSPHERE & POST-PROCESSING (Dust Motes, Vignette, Cached Film Grain)
// =========================================================================
let frameCount = 0;
let grainOx = 0;
let grainOy = 0;

function drawAtmosphereAndPost(dt, t, parX, parY) {
  // 1. Drifting atmospheric dust motes
  ctx.save();
  for (let i = 0; i < dustSpecks.length; i++) {
    const d = dustSpecks[i];
    d.x += d.vx * dt;
    d.y += (d.vy + Math.sin(t * 0.85 + d.phase) * 0.0038) * dt;
    if (d.x < -0.05) d.x = 1.05;
    if (d.y < -0.05) d.y = 1.05;
    if (d.y > 1.05) d.y = -0.05;

    const sx = d.x * width + parX * d.z * 1.4;
    const sy = d.y * height + parY * d.z * 1.4;
    const twinkle = 0.65 + 0.35 * Math.sin(t * 2.1 + d.phase);
    ctx.fillStyle = `rgba(216, 220, 228, ${d.alpha * twinkle})`;
    ctx.beginPath();
    ctx.arc(sx, sy, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2. Soft dark cinematic vignette
  ctx.save();
  const maxDim = Math.max(width, height);
  const vig = ctx.createRadialGradient(
    width * 0.51, height * 0.48, maxDim * 0.25,
    width * 0.50, height * 0.50, maxDim * 0.72
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(0.72, 'rgba(5, 5, 7, 0.24)');
  vig.addColorStop(1, 'rgba(4, 4, 6, 0.70)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  // 3. Lightweight cached fine film/paper grain overlay
  if (grainPattern) {
    if (frameCount % 2 === 0) {
      grainOx = Math.floor(Math.random() * 192);
      grainOy = Math.floor(Math.random() * 192);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.42;
    ctx.translate(-grainOx, -grainOy);
    ctx.fillStyle = grainPattern;
    ctx.fillRect(grainOx, grainOy, width + 192, height + 192);
    ctx.restore();
  }
}

// =========================================================================
// 9. MAIN ANIMATION LOOP (Clamped dt, Blinking, Micro-Saccades, Parallax)
// =========================================================================
let lastTime = 0;
let nextBlinkTime = 3.0;
let blinkState = 0;
let blinkProgress = -1;

// Subtle natural micro-saccade state
const saccade = {
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0,
  nextTime: 2.4
};



  let assetsReady = false;
  let frameCache = null; // { frames: HTMLCanvasElement[], cycle: number }
  let baking = false;

  function ensureAssets() {
    if (assetsReady || !ctx) return;
    try {
      buildProceduralAssets();
      if (typeof initParticles === 'function') initParticles();
      assetsReady = true;
    } catch (e) {
      console.warn('[indie_portrait] assets', e);
    }
  }

  /** Paint one logical frame into an offscreen canvas (character only, no topo bg). */
  function paintCharacterFrame(targetCtx, t, size) {
    const dt = 1 / 20;
    const charScale = size * 0.82;
    const breath = Math.sin(t * 1.45);
    const headBob = Math.sin(t * 1.45 - 0.45) * 0.0085;
    const headTilt = Math.sin(t * 0.72) * 0.015 - 0.024;
    const windGust = -0.82 - 0.44 * Math.sin(t * 0.88) - 0.26 * Math.sin(t * 2.08 + 1.1);
    const emberPulse = Math.pow(0.5 + 0.5 * Math.sin(t * 1.55 + Math.sin(t * 0.52) * 1.75), 2.3);
    let blinkState = 0;
    const blinkCycle = (t * 0.28) % 5.5;
    if (blinkCycle > 5.0) {
      const p = (blinkCycle - 5.0) / 0.5;
      blinkState = p < 0.5 ? Math.sin(p * Math.PI) : Math.cos((p - 0.5) * Math.PI);
    }
    const eyeOffsetX = Math.sin(t * 0.6) * 0.04;
    const eyeOffsetY = Math.cos(t * 0.5) * 0.03;
    const px = Math.sin(t * 0.46) * 0.12;
    const py = Math.cos(t * 0.34) * 0.08;

    targetCtx.save();
    targetCtx.translate(size / 2, size / 2 + size * 0.04);
    try {
      // Back hair — subsample locks for speed
      targetCtx.save();
      targetCtx.translate(px * 6, py * 6 + headBob * charScale);
      targetCtx.rotate(headTilt);
      if (typeof BACK_HAIR_LOCKS !== 'undefined') {
        for (let i = 0; i < BACK_HAIR_LOCKS.length; i += 2) {
          drawHairLock(targetCtx, charScale, BACK_HAIR_LOCKS[i], t, windGust, emberPulse);
        }
      }
      targetCtx.restore();

      targetCtx.save();
      targetCtx.translate(px * 10, py * 10);
      drawHoodie(targetCtx, charScale, breath);
      targetCtx.restore();

      targetCtx.save();
      targetCtx.translate(px * 12, py * 12 + headBob * 0.5 * charScale);
      drawNeck(targetCtx, charScale);
      targetCtx.restore();

      // Skip Verlet drawstrings in gift mode (expensive, barely visible at small size)

      targetCtx.save();
      targetCtx.translate(px * 18, py * 18 + headBob * charScale);
      targetCtx.rotate(headTilt);
      drawFaceAndFeatures(targetCtx, charScale, blinkState, emberPulse, eyeOffsetX, eyeOffsetY);
      const cigTipLocal = drawCigarette(targetCtx, charScale, emberPulse);

      targetCtx.save();
      targetCtx.translate(px * 3, py * 3);
      if (typeof SIDE_HAIR_LOCKS !== 'undefined') {
        for (let i = 0; i < SIDE_HAIR_LOCKS.length; i += 2) {
          drawHairLock(targetCtx, charScale, SIDE_HAIR_LOCKS[i], t, windGust, emberPulse);
        }
      }
      if (typeof FRONT_BANG_LOCKS !== 'undefined') {
        for (let i = 0; i < FRONT_BANG_LOCKS.length; i++) {
          drawHairLock(targetCtx, charScale, FRONT_BANG_LOCKS[i], t, windGust, emberPulse);
        }
      }
      drawHeadband(targetCtx, charScale);
      drawHairCrownCore(targetCtx, charScale);
      if (typeof CROWN_HAIR_LOCKS !== 'undefined') {
        for (let i = 0; i < CROWN_HAIR_LOCKS.length; i += 2) {
          drawHairLock(targetCtx, charScale, CROWN_HAIR_LOCKS[i], t, windGust, emberPulse);
        }
      }
      targetCtx.restore();

      // Lightweight smoke (no particle system update every sub-frame during bake)
      const cosT = Math.cos(headTilt), sinT = Math.sin(headTilt);
      const tipX = (cigTipLocal.x * cosT - cigTipLocal.y * sinT) * charScale;
      const tipY = (cigTipLocal.x * sinT + cigTipLocal.y * cosT + headBob) * charScale;
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.2 + i * 0.2) % 1;
        const x = tipX + Math.sin(t * 0.8 + i) * (8 + p * 20);
        const y = tipY - p * 70;
        targetCtx.save();
        targetCtx.globalAlpha = (1 - p) * 0.22;
        targetCtx.beginPath();
        targetCtx.ellipse(x, y, 6 + p * 16, 5 + p * 12, 0, 0, Math.PI * 2);
        targetCtx.fillStyle = 'rgba(190,195,205,0.7)';
        targetCtx.fill();
        targetCtx.restore();
      }
      targetCtx.restore();
    } catch (e) {
      console.warn('[indie_portrait] frame', e);
    }
    targetCtx.restore();
  }

  function ensureFrameCache() {
    if (frameCache || baking) return frameCache;
    baking = true;
    try {
      ensureAssets();
      const N = 16; // 16 prebaked frames — smooth enough, cheap to play back
      const size = 480;
      const cycle = 4.0;
      const frames = [];
      for (let i = 0; i < N; i++) {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const cctx = c.getContext('2d', { alpha: true });
        paintCharacterFrame(cctx, (i / N) * cycle, size);
        frames.push(c);
      }
      frameCache = { frames, cycle, size };
    } catch (e) {
      console.warn('[indie_portrait] bake', e);
    }
    baking = false;
    return frameCache;
  }

  /**
   * Gift draw: play prebaked frames (one heavy bake, then just drawImage).
   */
  function drawIndiePortraitGift(targetCtx, t) {
    const cache = ensureFrameCache();
    if (cache && cache.frames.length) {
      const idx = Math.floor(((t % cache.cycle) / cache.cycle) * cache.frames.length) % cache.frames.length;
      const img = cache.frames[idx];
      const s = 360; // display size in gift coords
      targetCtx.drawImage(img, -s / 2, -s / 2 - 10, s, s);
      return;
    }
    // Fallback live (slow path)
    ensureAssets();
    paintCharacterFrame(targetCtx, t, 360);
  }

  global.NexGiftIndiePortrait = {
    draw: drawIndiePortraitGift,
    ensureAssets
  };
})(typeof window !== 'undefined' ? window : globalThis);
