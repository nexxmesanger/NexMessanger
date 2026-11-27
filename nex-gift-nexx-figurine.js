/**
 * Nex gift: nexx_figurine — original 2.5D studio figurine + box jump animation.
 * Source: nexx_nft_gift_2_5d_figurine (adapted for Nex gift canvas).
 */
(function (global) {
  'use strict';

const lerp = (a, b, t) => a + (b - a) * t;

// -----------------------------------------------------------------------
// 1. PROCEDURAL TEXTURES (HIGH-RES V-KNIT, RIBBING & STUDIO MICRO-GRAIN)
// -----------------------------------------------------------------------
const Textures = {
  knitPattern: null,
  ribPattern: null,
  grainPattern: null,

  init(ctx) {
    this.knitPattern = ctx.createPattern(this.createKnitTile(), 'repeat');
    this.ribPattern = ctx.createPattern(this.createRibTile(), 'repeat');
    this.grainPattern = ctx.createPattern(this.createMicroGrainTile(), 'repeat');
  },

  // High-resolution interlocking chunky V-stitch knit pattern (40x48 for 2048 space)
  createKnitTile() {
    const c = document.createElement('canvas');
    c.width = 40;
    c.height = 48;
    const g = c.getContext('2d');

    // Soft vertical wale channel shading
    const waleGrad = g.createLinearGradient(0, 0, 20, 0);
    waleGrad.addColorStop(0.0, 'rgba(132, 129, 134, 0.17)');
    waleGrad.addColorStop(0.24, 'rgba(255, 255, 255, 0.09)');
    waleGrad.addColorStop(0.5, 'rgba(146, 143, 146, 0.11)');
    waleGrad.addColorStop(0.76, 'rgba(255, 255, 255, 0.10)');
    waleGrad.addColorStop(1.0, 'rgba(132, 129, 134, 0.17)');
    g.fillStyle = waleGrad;
    g.fillRect(0, 0, 20, 48);
    g.save();
    g.translate(20, 0);
    g.fillRect(0, 0, 20, 48);
    g.restore();

    const drawStitch = (ox, oy) => {
      g.lineCap = 'round';
      g.lineJoin = 'round';

      // Deep crevice occlusion beneath each V-loop
      g.strokeStyle = 'rgba(116, 113, 118, 0.27)';
      g.lineWidth = 4.4;
      g.beginPath();
      g.moveTo(ox + 3.6, oy + 5.6);
      g.quadraticCurveTo(ox + 5.6, oy + 13.0, ox + 10.0, oy + 19.2);
      g.quadraticCurveTo(ox + 14.4, oy + 13.0, ox + 16.4, oy + 5.6);
      g.stroke();

      // Left twisted yarn strand
      g.strokeStyle = 'rgba(255, 255, 255, 0.66)';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(ox + 3.0, oy + 3.4);
      g.quadraticCurveTo(ox + 5.0, oy + 11.0, ox + 9.3, oy + 16.8);
      g.stroke();

      // Right twisted yarn strand
      g.strokeStyle = 'rgba(250, 249, 248, 0.56)';
      g.lineWidth = 3.0;
      g.beginPath();
      g.moveTo(ox + 17.0, oy + 3.4);
      g.quadraticCurveTo(ox + 15.0, oy + 11.0, ox + 10.7, oy + 16.8);
      g.stroke();

      // Fine inner yarn twist groove
      g.strokeStyle = 'rgba(154, 150, 152, 0.18)';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(ox + 4.4, oy + 6.0);
      g.lineTo(ox + 8.4, oy + 14.0);
      g.moveTo(ox + 15.6, oy + 6.0);
      g.lineTo(ox + 11.6, oy + 14.0);
      g.stroke();

      // Tiny bright satin yarn catchlights
      g.fillStyle = 'rgba(255, 255, 255, 0.48)';
      g.beginPath();
      g.arc(ox + 5.4, oy + 7.5, 1.45, 0, Math.PI * 2);
      g.arc(ox + 14.6, oy + 7.5, 1.35, 0, Math.PI * 2);
      g.fill();
    };

    for (let row = -1; row <= 2; row++) {
      drawStitch(0, row * 24);
      drawStitch(20, row * 24 + 12);
    }

    return c;
  },

  // Sculpted thick ribbed knit pattern for crewneck collar, cuffs & bottom hem
  createRibTile() {
    const c = document.createElement('canvas');
    c.width = 28;
    c.height = 32;
    const g = c.getContext('2d');

    const grad = g.createLinearGradient(0, 0, 28, 0);
    grad.addColorStop(0.0, 'rgba(110, 108, 114, 0.38)');
    grad.addColorStop(0.24, 'rgba(255, 255, 255, 0.60)');
    grad.addColorStop(0.52, 'rgba(245, 244, 242, 0.25)');
    grad.addColorStop(0.78, 'rgba(132, 130, 136, 0.26)');
    grad.addColorStop(1.0, 'rgba(110, 108, 114, 0.38)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 28, 32);

    // Delicate horizontal V-rib ridges
    g.strokeStyle = 'rgba(120, 118, 124, 0.18)';
    g.lineWidth = 1.6;
    for (let y = 3; y < 32; y += 7.5) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(14, y + 2.4);
      g.lineTo(28, y);
      g.stroke();
    }

    return c;
  },

  // Ultra-fine deterministic photographic studio micro-grain
  createMicroGrainTile() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const img = g.createImageData(128, 128);
    const data = img.data;

    // Deterministic PRNG for clean, repeatable photographic grain
    let seed = 133742;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < data.length; i += 4) {
      const v = Math.floor(110 + rand() * 36);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 16; // ultra-subtle ~6% alpha tile
    }
    g.putImageData(img, 0, 0);
    return c;
  }
};

// -----------------------------------------------------------------------
// 2. SCULPTED 3D CLAY/VINYL HAIR STRAND RENDERER (66 STRANDS, 5 LAYERS)
// -----------------------------------------------------------------------
/**
 * Renders a single tapered, 3D molded-clay/vinyl hair lock with:
 * - Directional soft ambient cast shadow
 * - Warm ash-taupe / mushroom-gray base-to-tip gradient (#b5aaa3 / #8f847d / #5c534e / #3d3632)
 * - Deep underside core thickness bevel
 * - Bright sculpted central specular ridge (molded-clay bevel highlight)
 * - Soft studio key-light rim edge + crisp occlusion contour
 */
function drawSculptedHairLock(ctx, s) {
  const {
    x, y, rot = 0, scale = 1,
    pts, // [c1x, c1y, c2x, c2y, tipX, tipY, c3x, c3y, c4x, c4y, endX, endY]
    tone = 'mid', // 'occl' | 'back' | 'mid' | 'front' | 'crown'
    hiBias = 0.37,
    castShadow = true,
    shadowTint = 'hair', // 'hair' | 'skin'
    shadowOffset = [-7, 14]
  } = s;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(pts[0], pts[1], pts[2], pts[3], pts[4], pts[5]);
    ctx.bezierCurveTo(pts[6], pts[7], pts[8], pts[9], pts[10], pts[11]);
    ctx.closePath();
  };

  // 1) Soft directional cast shadow onto underlying hair or porcelain skin
  if (castShadow) {
    ctx.save();
    ctx.translate(shadowOffset[0], shadowOffset[1]);
    trace();
    ctx.fillStyle =
      shadowTint === 'skin'
        ? 'rgba(112, 74, 68, 0.25)'
        : tone === 'occl'
        ? 'rgba(34, 29, 27, 0.38)'
        : 'rgba(50, 44, 41, 0.28)';
    ctx.filter = 'blur(8px)';
    ctx.fill();
    ctx.restore();
  }

  // 2) Main sculpted mushroom-gray / ash-taupe gradient fill
  trace();
  const grad = ctx.createLinearGradient(0, 0, pts[4] * 0.92, pts[5] * 0.95);
  if (tone === 'occl') {
    grad.addColorStop(0.0, '#3d3632');
    grad.addColorStop(0.5, '#544c47');
    grad.addColorStop(1.0, '#6a605a');
  } else if (tone === 'back') {
    grad.addColorStop(0.0, '#514944');
    grad.addColorStop(0.42, '#796f68');
    grad.addColorStop(0.84, '#928780');
    grad.addColorStop(1.0, '#695f59');
  } else if (tone === 'mid') {
    grad.addColorStop(0.0, '#6f655f');
    grad.addColorStop(0.38, '#958a83');
    grad.addColorStop(0.78, '#aba099');
    grad.addColorStop(1.0, '#7d736c');
  } else if (tone === 'front') {
    grad.addColorStop(0.0, '#746a64');
    grad.addColorStop(0.35, '#9b9088');
    grad.addColorStop(0.74, '#b8ada6');
    grad.addColorStop(1.0, '#847a73');
  } else {
    // 'crown' bright studio-lit upper locks
    grad.addColorStop(0.0, '#857b74');
    grad.addColorStop(0.40, '#b3a8a1');
    grad.addColorStop(0.80, '#cbc1ba');
    grad.addColorStop(1.0, '#998e87');
  }
  ctx.fillStyle = grad;
  ctx.fill();

  // 3) Clipped 3D molded-clay bevel shading & specular ridge
  ctx.save();
  ctx.clip();

  const baseW = Math.hypot(pts[10], pts[11]);

  // Deep underside occlusion bevel for 3D sculptural thickness
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(pts[0] * 0.85, pts[1] * 0.85, pts[2] * 0.92, pts[3] * 0.92, pts[4], pts[5]);
  ctx.lineWidth = Math.max(11, baseW * 0.36);
  ctx.lineCap = 'round';
  ctx.strokeStyle = tone === 'occl' ? 'rgba(32, 27, 25, 0.50)' : 'rgba(62, 54, 50, 0.32)';
  ctx.stroke();

  // Secondary dark core crease along root transition
  const rootGrad = ctx.createRadialGradient(pts[10] * 0.3, pts[11] * 0.3, 4, pts[10] * 0.3, pts[11] * 0.3, baseW * 1.15);
  rootGrad.addColorStop(0, 'rgba(61, 54, 50, 0.24)');
  rootGrad.addColorStop(1, 'rgba(61, 54, 50, 0)');
  ctx.fillStyle = rootGrad;
  ctx.fillRect(-400, -400, 800, 800);

  // Bright sculpted central specular ridge (3D clay bevel)
  const mx1 = lerp(pts[0], pts[8], hiBias);
  const my1 = lerp(pts[1], pts[9], hiBias);
  const mx2 = lerp(pts[2], pts[6], hiBias);
  const my2 = lerp(pts[3], pts[7], hiBias);

  ctx.beginPath();
  ctx.moveTo(pts[10] * 0.44, pts[11] * 0.44);
  ctx.bezierCurveTo(mx1, my1, mx2, my2, pts[4] * 0.88, pts[5] * 0.88);
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(6.2, baseW * 0.17);
  const ridgeAlpha = tone === 'occl' ? 0.14 : tone === 'crown' ? 0.54 : 0.38;
  ctx.strokeStyle = `rgba(244, 239, 234, ${ridgeAlpha})`;
  ctx.stroke();

  // Crisp upper studio softbox specular sheen highlight
  if (tone === 'crown' || tone === 'front' || tone === 'mid') {
    ctx.beginPath();
    ctx.moveTo(pts[10] * 0.50, pts[11] * 0.50);
    ctx.quadraticCurveTo(mx1 * 0.72, my1 * 0.72, mx2 * 0.58, my2 * 0.58);
    ctx.lineWidth = Math.max(3.4, baseW * 0.08);
    ctx.strokeStyle = tone === 'crown' ? 'rgba(255, 253, 250, 0.48)' : 'rgba(255, 252, 248, 0.28)';
    ctx.stroke();
  }

  // Fine upper-right studio rim light along lit edge
  ctx.beginPath();
  ctx.moveTo(pts[10], pts[11]);
  ctx.bezierCurveTo(pts[8], pts[9], pts[6], pts[7], pts[4], pts[5]);
  ctx.lineWidth = 3.8;
  ctx.strokeStyle = tone === 'occl' ? 'rgba(165, 155, 148, 0.18)' : 'rgba(244, 238, 232, 0.52)';
  ctx.stroke();

  ctx.restore();

  // 4) Crisp ambient occlusion contour edge
  trace();
  ctx.lineWidth = 2.0;
  ctx.strokeStyle = 'rgba(58, 50, 46, 0.28)';
  ctx.stroke();

  ctx.restore();
}

// Helper to scale 1000-space hair definitions cleanly to 2048-space
const S = 2.048;
const scaleLock = (lock) => ({
  ...lock,
  x: lock.x * S,
  y: lock.y * S,
  pts: lock.pts.map((v) => v * S)
});

// -----------------------------------------------------------------------
// 66 SCULPTED HAIR STRANDS ORGANIZED ACROSS 5 DEPTH LAYERS
// -----------------------------------------------------------------------

// LAYER 1: Back nape & lower flaring tips behind neck/jaw (14 strands)
const HAIR_L1_NAPE = [
  { x: 406, y: 312, rot: 0.34, pts: [-44, 18, -58, 56, -24, 88, 10, 58, 20, 26, 22, 0], tone: 'occl' },
  { x: 422, y: 326, rot: 0.28, pts: [-38, 22, -48, 62, -14, 88, 12, 56, 18, 26, 22, 0], tone: 'occl' },
  { x: 440, y: 338, rot: 0.20, pts: [-32, 24, -40, 58, -14, 80, 12, 52, 18, 24, 20, 0], tone: 'occl' },
  { x: 458, y: 346, rot: 0.12, pts: [-24, 24, -28, 54, -8, 72, 12, 46, 18, 20, 18, 0], tone: 'occl' },
  { x: 478, y: 350, rot: 0.04, pts: [-18, 20, -20, 44, -2, 58, 12, 38, 16, 16, 16, 0], tone: 'occl' },
  { x: 540, y: 344, rot: -0.10, pts: [-14, 22, -10, 48, 14, 64, 26, 42, 24, 18, 18, -2], tone: 'occl' },
  { x: 558, y: 336, rot: -0.18, pts: [-16, 24, -10, 54, 20, 70, 34, 46, 30, 20, 20, -4], tone: 'occl' },
  { x: 576, y: 326, rot: -0.26, pts: [-16, 26, -6, 58, 28, 78, 40, 48, 34, 20, 22, -4], tone: 'occl' },
  { x: 592, y: 314, rot: -0.34, pts: [-14, 24, 4, 54, 40, 70, 46, 40, 34, 16, 20, -6], tone: 'occl' },
  { x: 604, y: 298, rot: -0.42, pts: [-12, 20, 10, 48, 48, 58, 46, 32, 30, 12, 18, -8], tone: 'back' },
  // Deep lower-left and lower-right flaring under-tips
  { x: 394, y: 288, rot: 0.14, pts: [-44, 20, -68, 54, -56, 86, -24, 72, -2, 46, 14, 22], tone: 'occl' },
  { x: 408, y: 306, rot: 0.06, pts: [-34, 26, -46, 66, -28, 94, -4, 74, 10, 46, 18, 20], tone: 'back' },
  { x: 606, y: 274, rot: -0.12, pts: [38, 22, 62, 56, 58, 86, 28, 70, 6, 44, -10, 22], tone: 'occl' },
  { x: 592, y: 294, rot: -0.06, pts: [30, 26, 48, 62, 42, 90, 16, 72, 2, 44, -14, 20], tone: 'back' }
].map(scaleLock);

// LAYER 2: Full rear crown volume & outer silhouette spikes (12 strands)
const HAIR_L2_REAR = [
  // Upper rear dome mass bridging crown to outer spikes
  { x: 432, y: 122, rot: 0.22, pts: [-52, 6, -90, 28, -104, 34, -74, 56, -38, 54, 0, 36], tone: 'back' },
  { x: 416, y: 150, rot: 0.24, pts: [-46, 8, -78, 22, -98, 12, -70, 42, -38, 48, -4, 34], tone: 'back' },
  { x: 400, y: 186, rot: 0.14, pts: [-56, 16, -90, 38, -104, 38, -74, 62, -36, 58, 0, 38], tone: 'back' },
  { x: 392, y: 226, rot: 0.06, pts: [-50, 22, -82, 56, -88, 76, -52, 74, -20, 56, 8, 36], tone: 'back' },
  { x: 396, y: 268, rot: -0.04, pts: [-40, 28, -62, 66, -50, 96, -20, 80, 4, 52, 14, 28], tone: 'occl' },
  { x: 410, y: 204, rot: 0.18, pts: [-48, 10, -80, 30, -92, 26, -64, 52, -30, 50, 2, 32], tone: 'mid' },

  // Right rear silhouette & flaring outer wing spikes
  { x: 564, y: 112, rot: -0.22, pts: [48, -4, 88, 18, 108, 24, 80, 52, 42, 52, 6, 36], tone: 'back' },
  { x: 584, y: 132, rot: -0.18, pts: [46, 4, 86, 20, 108, 12, 78, 46, 40, 52, 4, 36], tone: 'back' },
  { x: 604, y: 168, rot: -0.08, pts: [52, 16, 92, 34, 110, 32, 80, 60, 40, 60, 2, 38], tone: 'back' },
  { x: 612, y: 210, rot: 0.0, pts: [46, 24, 80, 54, 90, 74, 54, 70, 22, 54, -4, 34], tone: 'back' },
  { x: 606, y: 256, rot: 0.08, pts: [38, 28, 62, 62, 60, 90, 28, 76, 6, 48, -10, 26], tone: 'occl' },
  { x: 594, y: 192, rot: -0.12, pts: [46, 12, 82, 34, 96, 34, 66, 56, 30, 52, -2, 32], tone: 'mid' }
].map(scaleLock);

// LAYER 3: Layered side-swept flaring wing locks & cheek-framing curls (14 strands)
const HAIR_L3_SIDES = [
  // Left side layered wings & cheek curls (7 strands)
  { x: 434, y: 136, rot: 0.18, pts: [-50, 14, -86, 38, -100, 46, -66, 60, -30, 50, 2, 30], tone: 'mid' },
  { x: 424, y: 158, rot: 0.14, pts: [-52, 18, -86, 48, -94, 62, -58, 66, -24, 54, 4, 30], tone: 'mid' },
  { x: 412, y: 184, rot: 0.08, pts: [-54, 22, -80, 62, -80, 96, -46, 82, -16, 56, 10, 28], tone: 'mid' },
  { x: 406, y: 214, rot: 0.04, pts: [-46, 32, -58, 88, -32, 138, -12, 106, 2, 56, 18, 22], tone: 'mid' },
  { x: 418, y: 224, rot: 0.01, pts: [-36, 36, -38, 90, -10, 134, 10, 96, 16, 48, 24, 18], tone: 'front', shadowTint: 'skin' },
  { x: 432, y: 248, rot: -0.02, pts: [-24, 32, -24, 78, 2, 114, 16, 80, 18, 42, 20, 14], tone: 'front', shadowTint: 'skin' },
  { x: 400, y: 254, rot: 0.05, pts: [-38, 26, -54, 70, -48, 108, -22, 84, -2, 48, 14, 20], tone: 'back' },

  // Right side layered wings & cheek curls (7 strands)
  { x: 568, y: 128, rot: -0.16, pts: [46, 10, 84, 32, 100, 38, 68, 56, 30, 48, -2, 30], tone: 'mid' },
  { x: 582, y: 150, rot: -0.12, pts: [48, 16, 84, 44, 96, 56, 62, 62, 26, 52, -4, 30], tone: 'mid' },
  { x: 594, y: 174, rot: -0.08, pts: [50, 20, 80, 56, 86, 90, 50, 78, 18, 54, -8, 28], tone: 'mid' },
  { x: 598, y: 204, rot: -0.06, pts: [18, 26, 40, 80, 22, 134, 52, 96, 56, 44, 32, 12], tone: 'mid' },
  { x: 584, y: 214, rot: -0.03, pts: [12, 32, 24, 86, -2, 130, 28, 96, 36, 48, 26, 16], tone: 'front', shadowTint: 'skin' },
  { x: 574, y: 238, rot: -0.01, pts: [10, 30, 14, 76, -10, 112, 18, 82, 24, 42, 18, 14], tone: 'front', shadowTint: 'skin' },
  { x: 602, y: 246, rot: -0.04, pts: [36, 24, 52, 66, 48, 102, 22, 80, 4, 46, -12, 18], tone: 'back' }
].map(scaleLock);

// LAYER 4: Upper crown volume with natural center-top parting & iconic curved ahoge (12 strands)
const HAIR_L4_CROWN = [
  { x: 486, y: 96, rot: 0.0, pts: [-80, 10, -128, 66, -124, 134, -84, 100, -40, 54, 6, 28], tone: 'crown' },
  { x: 494, y: 94, rot: 0.0, pts: [50, -14, 128, 18, 162, 92, 124, 80, 76, 52, 12, 30], tone: 'crown' },
  { x: 476, y: 100, rot: 0.02, pts: [-68, 22, -110, 78, -98, 144, -64, 104, -26, 56, 10, 26], tone: 'mid' },
  { x: 506, y: 98, rot: -0.02, pts: [44, 6, 112, 44, 138, 116, 98, 98, 52, 62, 6, 30], tone: 'crown' },
  { x: 468, y: 106, rot: 0.04, pts: [-46, 14, -78, 54, -76, 102, -44, 78, -16, 44, 8, 20], tone: 'crown' },
  { x: 518, y: 104, rot: -0.04, pts: [36, 10, 82, 44, 96, 94, 62, 76, 28, 46, -4, 22], tone: 'crown' },
  { x: 482, y: 102, rot: 0.0, pts: [-44, 22, -60, 74, -24, 114, 4, 80, 10, 40, 16, 14], tone: 'crown' },
  { x: 494, y: 100, rot: 0.0, pts: [18, 18, 58, 58, 64, 106, 32, 82, 8, 44, -8, 16], tone: 'crown' },
  { x: 488, y: 98, rot: 0.0, pts: [-28, 20, -30, 64, 4, 96, 20, 66, 16, 32, 12, 10], tone: 'crown' },
  { x: 500, y: 102, rot: -0.02, pts: [8, 22, 34, 62, 32, 98, 10, 72, -4, 38, -12, 14], tone: 'front' },
  { x: 490, y: 98, rot: 0.0, pts: [-14, 18, -12, 54, 14, 82, 22, 54, 16, 28, 10, 8], tone: 'crown', castShadow: false },
  // Iconic curved top-left ahoge strand arching upward
  { x: 492, y: 98, rot: 0.0, pts: [-14, -32, -56, -38, -84, -14, -48, -22, -18, -12, -2, 6], tone: 'crown', castShadow: false }
].map(scaleLock);

// LAYER 5: Sculpted overlapping front bangs casting shadows onto forehead & brows (14 strands)
const HAIR_L5_BANGS = [
  // Outer temple-arching bangs
  { x: 454, y: 116, rot: 0.02, pts: [-70, 36, -98, 100, -76, 166, -48, 120, -24, 68, 10, 26], tone: 'mid', shadowTint: 'skin' },
  { x: 522, y: 110, rot: -0.02, pts: [40, 18, 102, 62, 122, 140, 82, 118, 40, 76, 2, 32], tone: 'crown', shadowTint: 'skin' },
  { x: 464, y: 118, rot: 0.01, pts: [-58, 42, -80, 110, -48, 168, -22, 122, -8, 68, 16, 28], tone: 'front', shadowTint: 'skin' },
  { x: 512, y: 114, rot: -0.02, pts: [26, 30, 78, 88, 92, 156, 54, 124, 22, 76, -6, 30], tone: 'front', shadowTint: 'skin' },

  // Mid-forehead sculpted bangs sweeping gracefully over eyebrows
  { x: 472, y: 120, rot: 0.0, pts: [-44, 46, -56, 116, -20, 170, 2, 124, 8, 68, 20, 24], tone: 'front', shadowTint: 'skin' },
  { x: 504, y: 116, rot: -0.01, pts: [14, 38, 50, 100, 66, 160, 28, 126, 6, 72, -12, 28], tone: 'front', shadowTint: 'skin' },
  { x: 480, y: 122, rot: 0.0, pts: [-32, 48, -38, 118, -2, 170, 12, 124, 14, 68, 22, 24], tone: 'crown', shadowTint: 'skin' },
  { x: 498, y: 118, rot: 0.0, pts: [2, 46, 32, 110, 48, 166, 12, 128, -6, 72, -16, 28], tone: 'crown', shadowTint: 'skin' },

  // Secondary framing wisps near outer eye corners
  { x: 452, y: 138, rot: 0.03, pts: [-34, 38, -46, 94, -30, 142, -10, 102, 2, 54, 14, 20], tone: 'front', shadowTint: 'skin' },
  { x: 526, y: 132, rot: -0.03, pts: [20, 32, 54, 82, 62, 134, 30, 104, 10, 58, -8, 22], tone: 'front', shadowTint: 'skin' },

  // Hero central sculptural bangs falling softly between the eyes
  { x: 486, y: 124, rot: 0.0, pts: [-24, 46, -18, 114, 24, 164, 28, 110, 22, 56, 14, 18], tone: 'crown', shadowTint: 'skin' },
  { x: 492, y: 122, rot: 0.0, pts: [-12, 42, 4, 98, 40, 144, 26, 96, 16, 48, 8, 14], tone: 'front', shadowTint: 'skin' },
  { x: 478, y: 124, rot: 0.01, pts: [-28, 38, -32, 94, -12, 138, 4, 96, 10, 48, 16, 16], tone: 'front', shadowTint: 'skin' },
  { x: 488, y: 116, rot: 0.0, pts: [-16, 34, -8, 84, 14, 122, 18, 80, 14, 40, 10, 12], tone: 'crown', castShadow: false }
].map(scaleLock);

// -----------------------------------------------------------------------
// 3. STUDIO-GRADE STATIC 2.5D RENDERING PIPELINE (2048x2048 SPACE)
// -----------------------------------------------------------------------
const Renderer = {
  /**
   * Seamless matte studio cyclorama gray backdrop (#89888e -> #9c9ba1 -> #b1b0b5),
   * subtle radial studio lighting vignette, ultra-fine photographic micro-grain,
   * and multi-layered studio floor + contact ambient occlusion shadows.
   */
  drawStudioBackdrop(ctx, vw, vh, scale, cx, cy) {
    // 1) Seamless matte studio cyclorama vertical gradient
    const bgVert = ctx.createLinearGradient(0, 0, 0, vh);
    bgVert.addColorStop(0.0, '#89888e');
    bgVert.addColorStop(0.46, '#9c9ba1');
    bgVert.addColorStop(0.75, '#a7a6ac');
    bgVert.addColorStop(0.87, '#b1b0b5');
    bgVert.addColorStop(1.0, '#a4a3a9');
    ctx.fillStyle = bgVert;
    ctx.fillRect(0, 0, vw, vh);

    // 2) Soft upper-right key-light studio falloff & gentle edge vignette
    const vignette = ctx.createRadialGradient(
      cx + scale * 120,
      cy - scale * 220,
      scale * 80,
      cx,
      cy,
      Math.max(vw, vh) * 0.80
    );
    vignette.addColorStop(0.0, 'rgba(235, 234, 238, 0.14)');
    vignette.addColorStop(0.50, 'rgba(156, 155, 161, 0.0)');
    vignette.addColorStop(1.0, 'rgba(64, 63, 70, 0.34)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, vw, vh);

    // 3) Ultra-fine photographic studio micro-grain
    if (Textures.grainPattern) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = Textures.grainPattern;
      ctx.fillRect(0, 0, vw, vh);
      ctx.restore();
    }

    // 4) Multi-layered Studio Floor Drop Shadow & Tight Contact Ambient Occlusion
    ctx.save();
    ctx.translate(cx - 1024 * scale, cy - 1024 * scale);
    ctx.scale(scale, scale);

    // Wide diffused softbox ground shadow
    ctx.save();
    ctx.translate(1045, 1868);
    ctx.scale(1.10, 0.22);
    const wideSh = ctx.createRadialGradient(0, 0, 56, 0, 0, 750);
    wideSh.addColorStop(0.0, 'rgba(34, 33, 40, 0.36)');
    wideSh.addColorStop(0.50, 'rgba(48, 47, 55, 0.18)');
    wideSh.addColorStop(1.0, 'rgba(60, 59, 66, 0.0)');
    ctx.fillStyle = wideSh;
    ctx.beginPath();
    ctx.arc(0, 0, 750, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Tight, dark contact ambient occlusion directly beneath contact points
    const drawContactAO = (x, y, rx, ry, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      g.addColorStop(0.0, `rgba(20, 20, 26, ${alpha})`);
      g.addColorStop(0.56, `rgba(32, 32, 40, ${alpha * 0.42})`);
      g.addColorStop(1.0, 'rgba(32, 32, 40, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawContactAO(482, 1790, 118, 28, 0.38);  // Tucked left foot
    drawContactAO(612, 1882, 204, 44, 0.66);  // Left bent knee
    drawContactAO(865, 1854, 158, 40, 0.56);  // Tucked hands & lap
    drawContactAO(1074, 1916, 232, 48, 0.70); // Right foreground knee
    drawContactAO(1470, 1860, 310, 44, 0.54); // Outstretched right calf & foot

    ctx.restore();
  },

  /**
   * Layer 1: Seated Legs, Bare Thigh Peek & 3D Striped Thigh-High Socks
   */
  drawLegsAndSocks(ctx) {
    const drawBand = (x1, y1, cx1, cy1, x2, y2, w) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx1, cy1, x2, y2);
      ctx.lineWidth = w;
      ctx.lineCap = 'butt';
      ctx.strokeStyle = '#1c1c20';
      ctx.stroke();

      // Subtle satin sheen along the upper curvature of the black stripe (#4a4a52)
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx1, cy1, x2, y2);
      ctx.lineWidth = w * 0.34;
      ctx.strokeStyle = 'rgba(74, 74, 82, 0.24)';
      ctx.stroke();
    };

    // 1A) Far-left tucked foot peeking behind left knee
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(610, 1626);
    ctx.bezierCurveTo(512, 1646, 450, 1672, 454, 1728);
    ctx.bezierCurveTo(458, 1782, 524, 1798, 610, 1778);
    ctx.closePath();
    ctx.fillStyle = '#1c1c20';
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = '#e8e7e5';
    ctx.beginPath();
    ctx.ellipse(548, 1708, 37, 78, 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(496, 1716, 17, 62, 0.25, 0, Math.PI * 2);
    ctx.fill();

    const tuckGrad = ctx.createLinearGradient(454, 1638, 606, 1778);
    tuckGrad.addColorStop(0, 'rgba(18, 18, 24, 0.32)');
    tuckGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
    tuckGrad.addColorStop(1, 'rgba(14, 14, 20, 0.72)');
    ctx.fillStyle = tuckGrad;
    ctx.fillRect(438, 1618, 198, 190);
    ctx.restore();

    // 1B) Viewer's Left Bent Knee
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(716, 1585);
    ctx.bezierCurveTo(598, 1614, 488, 1684, 484, 1778);
    ctx.bezierCurveTo(480, 1864, 548, 1900, 644, 1890);
    ctx.bezierCurveTo(738, 1880, 795, 1840, 832, 1786);
    ctx.bezierCurveTo(836, 1688, 790, 1606, 716, 1585);
    ctx.closePath();
    ctx.fillStyle = '#ecebe9';
    ctx.fill();
    ctx.clip();

    drawBand(462, 1749, 549, 1814, 627, 1908, 66);
    drawBand(516, 1642, 631, 1728, 742, 1892, 70);
    drawBand(602, 1581, 725, 1671, 832, 1826, 66);
    drawBand(706, 1560, 803, 1628, 870, 1730, 50);

    // Cylindrical 3D shading + satin softbox highlight + core shadow
    const lkShade = ctx.createRadialGradient(602, 1704, 24, 644, 1758, 232);
    lkShade.addColorStop(0.0, 'rgba(255, 255, 255, 0.30)');
    lkShade.addColorStop(0.42, 'rgba(255, 255, 255, 0.0)');
    lkShade.addColorStop(0.80, 'rgba(28, 28, 36, 0.36)');
    lkShade.addColorStop(1.0, 'rgba(18, 18, 24, 0.66)');
    ctx.fillStyle = lkShade;
    ctx.fillRect(460, 1565, 400, 350);

    // Cast shadow from left sleeve & tucked hand
    const lkAO = ctx.createLinearGradient(706, 1608, 820, 1814);
    lkAO.addColorStop(0, 'rgba(22, 22, 28, 0.48)');
    lkAO.addColorStop(0.52, 'rgba(22, 22, 28, 0.16)');
    lkAO.addColorStop(1, 'rgba(22, 22, 28, 0.52)');
    ctx.fillStyle = lkAO;
    ctx.fillRect(656, 1565, 195, 340);
    ctx.restore();

    // 1C) Warm Porcelain-Peach Bare Right Upper Thigh Peek
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1060, 1568);
    ctx.bezierCurveTo(1155, 1516, 1278, 1548, 1328, 1663);
    ctx.bezierCurveTo(1328, 1732, 1258, 1758, 1157, 1736);
    ctx.bezierCurveTo(1073, 1720, 1032, 1646, 1060, 1568);
    ctx.closePath();

    const thighGrad = ctx.createLinearGradient(1094, 1560, 1302, 1720);
    thighGrad.addColorStop(0.0, '#d8b0a3');
    thighGrad.addColorStop(0.42, '#f4dcd2');
    thighGrad.addColorStop(0.82, '#efd7cd');
    thighGrad.addColorStop(1.0, '#cca396');
    ctx.fillStyle = thighGrad;
    ctx.fill();

    ctx.clip();
    // Soft warm shadow cast by ribbed bottom sweater hem onto bare thigh
    ctx.beginPath();
    ctx.moveTo(1122, 1532);
    ctx.quadraticCurveTo(1258, 1572, 1336, 1684);
    ctx.lineWidth = 42;
    ctx.strokeStyle = 'rgba(176, 116, 102, 0.38)';
    ctx.filter = 'blur(10px)';
    ctx.stroke();
    ctx.restore();

    // 1D) Extended Right Calf & Foot (viewer's right)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1130, 1704);
    ctx.bezierCurveTo(1266, 1688, 1388, 1708, 1458, 1700);
    ctx.bezierCurveTo(1508, 1662, 1560, 1668, 1630, 1696);
    ctx.bezierCurveTo(1712, 1724, 1765, 1758, 1757, 1814);
    ctx.bezierCurveTo(1753, 1855, 1716, 1864, 1642, 1860);
    ctx.bezierCurveTo(1544, 1856, 1442, 1864, 1314, 1888);
    ctx.bezierCurveTo(1220, 1908, 1134, 1925, 1078, 1922);
    ctx.closePath();
    ctx.fillStyle = '#ecebe9';
    ctx.fill();
    ctx.clip();

    // Curved 3D cylindrical black stripes wrapping around calf & foot
    const shinStripes = [
      { x: 1180, w: 48, bend: 24 },
      { x: 1266, w: 46, bend: 20 },
      { x: 1348, w: 44, bend: 18 },
      { x: 1425, w: 42, bend: 16 },
      { x: 1504, w: 44, bend: 18 },
      { x: 1594, w: 46, bend: 20 }
    ];
    shinStripes.forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(s.x - 8, 1648);
      ctx.quadraticCurveTo(s.x + s.bend, 1778, s.x - 12, 1936);
      ctx.lineWidth = s.w;
      ctx.strokeStyle = '#1c1c20';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(s.x - 8, 1648);
      ctx.quadraticCurveTo(s.x + s.bend, 1778, s.x - 12, 1936);
      ctx.lineWidth = s.w * 0.30;
      ctx.strokeStyle = 'rgba(74, 74, 82, 0.24)';
      ctx.stroke();
    });

    // Black-tipped right foot toe cap
    ctx.beginPath();
    ctx.moveTo(1680, 1688);
    ctx.quadraticCurveTo(1704, 1778, 1668, 1874);
    ctx.lineTo(1778, 1874);
    ctx.lineTo(1778, 1688);
    ctx.closePath();
    ctx.fillStyle = '#19191e';
    ctx.fill();

    // Cylindrical top-to-bottom studio shading + subtle floor bounce light
    const shinShade = ctx.createLinearGradient(0, 1675, 0, 1900);
    shinShade.addColorStop(0.0, 'rgba(255, 255, 255, 0.30)');
    shinShade.addColorStop(0.28, 'rgba(255, 255, 255, 0.04)');
    shinShade.addColorStop(0.66, 'rgba(26, 26, 34, 0.16)');
    shinShade.addColorStop(0.92, 'rgba(18, 18, 24, 0.58)');
    shinShade.addColorStop(1.0, 'rgba(155, 155, 164, 0.20)');
    ctx.fillStyle = shinShade;
    ctx.fillRect(1065, 1648, 715, 296);

    // Satin softbox specular ribbon along top of calf & foot
    ctx.beginPath();
    ctx.moveTo(1176, 1724);
    ctx.quadraticCurveTo(1402, 1716, 1708, 1758);
    ctx.lineWidth = 22;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.filter = 'blur(8px)';
    ctx.stroke();
    ctx.restore();

    // 1E) Prominent Right Foreground Bent Knee
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1096, 1602);
    ctx.bezierCurveTo(996, 1602, 910, 1688, 914, 1794);
    ctx.bezierCurveTo(918, 1892, 1000, 1934, 1098, 1925);
    ctx.bezierCurveTo(1196, 1916, 1246, 1839, 1232, 1736);
    ctx.bezierCurveTo(1220, 1650, 1176, 1602, 1096, 1602);
    ctx.closePath();
    ctx.fillStyle = '#eeedeb';
    ctx.fill();
    ctx.clip();

    // Curved 3D stripes wrapping around rounded right knee cap
    drawBand(1008, 1585, 1142, 1622, 1232, 1736, 50);
    drawBand(938, 1654, 1075, 1684, 1184, 1814, 54);
    drawBand(893, 1778, 1014, 1753, 1114, 1900, 58);
    drawBand(926, 1896, 1004, 1876, 1048, 1942, 48);

    // 3D spherical vinyl shading + softbox key-light specular
    const rkShade = ctx.createRadialGradient(1036, 1728, 28, 1074, 1778, 222);
    rkShade.addColorStop(0.0, 'rgba(255, 255, 255, 0.34)');
    rkShade.addColorStop(0.44, 'rgba(255, 255, 255, 0.0)');
    rkShade.addColorStop(0.82, 'rgba(26, 26, 34, 0.36)');
    rkShade.addColorStop(1.0, 'rgba(16, 16, 22, 0.62)');
    ctx.fillStyle = rkShade;
    ctx.fillRect(890, 1585, 370, 360);

    // Soft shadow crease separating right knee cap from extended calf
    ctx.beginPath();
    ctx.moveTo(1180, 1712);
    ctx.quadraticCurveTo(1142, 1798, 1110, 1896);
    ctx.lineWidth = 20;
    ctx.strokeStyle = 'rgba(22, 22, 28, 0.28)';
    ctx.filter = 'blur(7px)';
    ctx.stroke();
    ctx.restore();
  },

  /**
   * Layer 2: Oversized White Chunky Knit Sweater Torso, Bottom Hem & Ribbed Collar
   */
  drawSweaterTorso(ctx) {
    // 2A) Chunky Ribbed Bottom Hem curving over right hip/thigh
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1122, 1474);
    ctx.bezierCurveTo(1224, 1526, 1348, 1614, 1418, 1704);
    ctx.bezierCurveTo(1482, 1676, 1478, 1585, 1446, 1512);
    ctx.bezierCurveTo(1396, 1434, 1270, 1418, 1122, 1474);
    ctx.closePath();

    const hemGrad = ctx.createLinearGradient(1146, 1474, 1464, 1680);
    hemGrad.addColorStop(0.0, '#b8b5b2');
    hemGrad.addColorStop(0.45, '#ecebe9');
    hemGrad.addColorStop(0.85, '#dbd9d7');
    hemGrad.addColorStop(1.0, '#aeb0b6');
    ctx.fillStyle = hemGrad;
    ctx.fill();

    ctx.clip();
    if (Textures.ribPattern) {
      ctx.save();
      ctx.translate(1290, 1578);
      ctx.rotate(0.55);
      ctx.fillStyle = Textures.ribPattern;
      ctx.fillRect(-276, -216, 552, 432);
      ctx.restore();
    }
    // Subtle bottom hem rim occlusion
    ctx.beginPath();
    ctx.moveTo(1122, 1474);
    ctx.bezierCurveTo(1224, 1526, 1348, 1614, 1418, 1704);
    ctx.lineWidth = 14;
    ctx.strokeStyle = 'rgba(130, 126, 128, 0.34)';
    ctx.filter = 'blur(5px)';
    ctx.stroke();
    ctx.restore();

    // 2B) Main Slouchy Oversized Knit Torso
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(938, 815);
    ctx.bezierCurveTo(872, 856, 824, 914, 802, 996);
    ctx.bezierCurveTo(782, 1142, 802, 1344, 844, 1520);
    ctx.bezierCurveTo(952, 1572, 1096, 1581, 1204, 1548);
    ctx.bezierCurveTo(1322, 1587, 1405, 1654, 1446, 1630);
    ctx.bezierCurveTo(1478, 1540, 1446, 1400, 1422, 1270);
    ctx.bezierCurveTo(1400, 1116, 1384, 970, 1322, 876);
    ctx.bezierCurveTo(1286, 819, 1241, 782, 1184, 774);
    ctx.closePath();

    // Warm off-white knit base with soft upper-right key light & cool left ambient bounce
    const torsoGrad = ctx.createLinearGradient(802, 890, 1444, 1556);
    torsoGrad.addColorStop(0.0, '#c0c1c8');
    torsoGrad.addColorStop(0.24, '#e4e3e3');
    torsoGrad.addColorStop(0.58, '#f3f2f0');
    torsoGrad.addColorStop(0.86, '#dddcda');
    torsoGrad.addColorStop(1.0, '#b4b2b2');
    ctx.fillStyle = torsoGrad;
    ctx.fill();

    ctx.clip();

    // High-res interlocking V-stitch knit pattern
    if (Textures.knitPattern) {
      ctx.save();
      ctx.globalAlpha = 0.90;
      ctx.fillStyle = Textures.knitPattern;
      ctx.fillRect(758, 758, 738, 922);
      ctx.restore();
    }

    // Deep sculpted torso fold shadows (#b8b5b2 to #9e9b99)
    const chestFold = ctx.createRadialGradient(934, 1142, 32, 954, 1164, 276);
    chestFold.addColorStop(0, 'rgba(136, 134, 140, 0.30)');
    chestFold.addColorStop(1, 'rgba(136, 134, 140, 0)');
    ctx.fillStyle = chestFold;
    ctx.fillRect(778, 860, 462, 604);

    // Cast shadow from right foreground sleeve draping across torso
    ctx.beginPath();
    ctx.moveTo(1280, 1014);
    ctx.bezierCurveTo(1198, 1198, 1086, 1368, 932, 1506);
    ctx.lineWidth = 92;
    ctx.strokeStyle = 'rgba(120, 118, 124, 0.32)';
    ctx.filter = 'blur(22px)';
    ctx.stroke();

    // Glossy vinyl/resin specular sheen on upper-right shoulder & lower-right hip
    ctx.filter = 'none';
    const shoulderSheen = ctx.createRadialGradient(1274, 918, 16, 1262, 950, 200);
    shoulderSheen.addColorStop(0.0, 'rgba(255, 255, 255, 0.68)');
    shoulderSheen.addColorStop(0.48, 'rgba(255, 255, 255, 0.18)');
    shoulderSheen.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = shoulderSheen;
    ctx.fillRect(1045, 774, 430, 400);

    const hipSheen = ctx.createRadialGradient(1396, 1510, 12, 1390, 1520, 120);
    hipSheen.addColorStop(0.0, 'rgba(255, 255, 255, 0.52)');
    hipSheen.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = hipSheen;
    ctx.fillRect(1260, 1390, 240, 250);
    ctx.restore();

    // 2C) Thick Sculpted Ribbed Crewneck Collar
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(1069, 827, 148, 66, -0.14, 0, Math.PI * 2);
    const colGrad = ctx.createLinearGradient(926, 788, 1212, 876);
    colGrad.addColorStop(0.0, '#bebec4');
    colGrad.addColorStop(0.35, '#eae9e7');
    colGrad.addColorStop(0.75, '#f6f5f3');
    colGrad.addColorStop(1.0, '#cccbcd');
    ctx.fillStyle = colGrad;
    ctx.fill();

    ctx.clip();
    if (Textures.ribPattern) {
      ctx.save();
      ctx.translate(1069, 827);
      ctx.rotate(-0.14);
      ctx.fillStyle = Textures.ribPattern;
      ctx.fillRect(-174, -92, 348, 184);
      ctx.restore();
    }

    // Collar lower rim occlusion
    ctx.beginPath();
    ctx.ellipse(1069, 827, 148, 66, -0.14, 0.14, Math.PI - 0.14);
    ctx.lineWidth = 15;
    ctx.strokeStyle = 'rgba(118, 118, 126, 0.40)';
    ctx.stroke();
    ctx.restore();

    // Inner collar opening shadow around collarbone
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(1069, 809, 100, 37, -0.14, 0, Math.PI * 2);
    const holeGrad = ctx.createLinearGradient(983, 788, 1146, 844);
    holeGrad.addColorStop(0, '#9e7e75');
    holeGrad.addColorStop(0.5, '#c6a499');
    holeGrad.addColorStop(1, '#ae8f85');
    ctx.fillStyle = holeGrad;
    ctx.fill();
    ctx.restore();
  },

  /**
   * Layer 3: Delicate Pale Hands + Long Billowy Sweater Sleeves & Ribbed Cuffs
   */
  drawArmsAndHands(ctx) {
    // 3A) Delicate Pale Porcelain-Vinyl Hands tucked demurely between knees
    const drawHand = (hx, hy, mirror) => {
      ctx.save();
      ctx.translate(hx, hy);
      if (mirror) ctx.scale(-1, 1);

      ctx.beginPath();
      ctx.moveTo(-49, -24);
      ctx.bezierCurveTo(-58, 45, -54, 98, -33, 115);
      ctx.bezierCurveTo(-8, 127, 29, 127, 45, 106);
      ctx.bezierCurveTo(58, 82, 54, 24, 45, -24);
      ctx.closePath();

      const handGrad = ctx.createLinearGradient(-45, -10, 45, 112);
      handGrad.addColorStop(0.0, '#d5aea1');
      handGrad.addColorStop(0.35, '#f4e5de');
      handGrad.addColorStop(0.75, '#ecc9be');
      handGrad.addColorStop(1.0, '#cea395');
      ctx.fillStyle = handGrad;
      ctx.fill();

      // Delicately sculpted fingers pointing down with warm peach SSS (#e3afa2)
      const fingers = [-31, -10, 10, 29];
      fingers.forEach((fx, i) => {
        const len = i === 0 || i === 3 ? 94 : 108;
        ctx.beginPath();
        ctx.moveTo(fx, 16);
        ctx.quadraticCurveTo(fx + (i - 1.5) * 2.4, 70, fx + (i - 1.5) * 1.6, len);
        ctx.lineWidth = 21.5;
        ctx.lineCap = 'round';
        ctx.strokeStyle = i % 2 === 0 ? '#f1d9cf' : '#e9cbc0';
        ctx.stroke();

        // Warm peach subsurface glow at fingertips
        ctx.fillStyle = 'rgba(227, 175, 162, 0.36)';
        ctx.beginPath();
        ctx.arc(fx + (i - 1.5) * 1.6, len - 6, 8.5, 0, Math.PI * 2);
        ctx.fill();

        // Soft warm crevice shadow between fingers
        if (i < 3) {
          ctx.beginPath();
          ctx.moveTo(fx + 10.6, 32);
          ctx.lineTo(fx + 11.0, 106);
          ctx.lineWidth = 3.2;
          ctx.strokeStyle = 'rgba(156, 98, 86, 0.38)';
          ctx.stroke();
        }
      });

      // Warm ambient occlusion cast by ribbed sweater cuff onto hands
      const cuffAO = ctx.createLinearGradient(0, -24, 0, 24);
      cuffAO.addColorStop(0, 'rgba(132, 86, 76, 0.50)');
      cuffAO.addColorStop(1, 'rgba(132, 86, 76, 0)');
      ctx.fillStyle = cuffAO;
      ctx.fillRect(-58, -28, 116, 46);

      ctx.restore();
    };

    drawHand(906, 1716, true);
    drawHand(811, 1720, false);

    // 3B) Heavy Draped Left Sleeve hanging straight down
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(856, 934);
    ctx.bezierCurveTo(778, 1065, 708, 1262, 668, 1424);
    ctx.bezierCurveTo(639, 1532, 660, 1602, 721, 1646);
    ctx.bezierCurveTo(782, 1672, 860, 1658, 888, 1614);
    ctx.bezierCurveTo(930, 1520, 950, 1348, 938, 1164);
    ctx.bezierCurveTo(926, 1052, 909, 970, 856, 934);
    ctx.closePath();

    const lsGrad = ctx.createLinearGradient(648, 1250, 934, 1310);
    lsGrad.addColorStop(0.0, '#c0c2c9');
    lsGrad.addColorStop(0.30, '#e8e7e6');
    lsGrad.addColorStop(0.66, '#f6f5f3');
    lsGrad.addColorStop(1.0, '#c2c2c8');
    ctx.fillStyle = lsGrad;
    ctx.fill();

    ctx.clip();
    if (Textures.knitPattern) {
      ctx.save();
      ctx.translate(798, 1270);
      ctx.rotate(0.18);
      ctx.globalAlpha = 0.90;
      ctx.fillStyle = Textures.knitPattern;
      ctx.fillRect(-266, -430, 532, 860);
      ctx.restore();
    }

    // Dropped shoulder seam crease
    ctx.beginPath();
    ctx.moveTo(798, 1000);
    ctx.quadraticCurveTo(872, 1044, 930, 1060);
    ctx.lineWidth = 7.4;
    ctx.strokeStyle = 'rgba(124, 122, 130, 0.38)';
    ctx.stroke();

    // Billowy fabric gather fold shadow above left wrist cuff
    ctx.beginPath();
    ctx.moveTo(664, 1512);
    ctx.quadraticCurveTo(774, 1564, 892, 1520);
    ctx.lineWidth = 38;
    ctx.strokeStyle = 'rgba(128, 128, 136, 0.28)';
    ctx.filter = 'blur(12px)';
    ctx.stroke();

    // Glossy figurine softbox sheen patch on outer left sleeve
    ctx.filter = 'none';
    const lsSheen = ctx.createRadialGradient(840, 1198, 20, 830, 1228, 240);
    lsSheen.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
    lsSheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = lsSheen;
    ctx.fillRect(656, 962, 308, 532);
    ctx.restore();

    // Left Ribbed Wrist Cuff
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(716, 1614, 160, 115, [24, 24, 36, 36]);
    const lCuffGrad = ctx.createLinearGradient(716, 1672, 876, 1672);
    lCuffGrad.addColorStop(0, '#babbc2');
    lCuffGrad.addColorStop(0.42, '#eae9e7');
    lCuffGrad.addColorStop(0.85, '#dbdadb');
    lCuffGrad.addColorStop(1, '#b4b5bc');
    ctx.fillStyle = lCuffGrad;
    ctx.fill();
    ctx.clip();
    if (Textures.ribPattern) {
      ctx.fillStyle = Textures.ribPattern;
      ctx.fillRect(706, 1606, 184, 134);
    }
    ctx.restore();

    // 3C) Voluminous Right Sleeve angling diagonally across front toward hands
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1322, 910);
    ctx.bezierCurveTo(1392, 1028, 1396, 1200, 1314, 1344);
    ctx.bezierCurveTo(1224, 1499, 1106, 1610, 1000, 1646);
    ctx.bezierCurveTo(918, 1672, 864, 1638, 864, 1568);
    ctx.bezierCurveTo(864, 1490, 934, 1408, 1016, 1322);
    ctx.bezierCurveTo(1110, 1224, 1151, 1086, 1196, 950);
    ctx.bezierCurveTo(1228, 888, 1282, 872, 1322, 910);
    ctx.closePath();

    const rsGrad = ctx.createLinearGradient(890, 1270, 1382, 1178);
    rsGrad.addColorStop(0.0, '#c2c3c9');
    rsGrad.addColorStop(0.32, '#e8e7e6');
    rsGrad.addColorStop(0.68, '#f7f6f4');
    rsGrad.addColorStop(1.0, '#cecdcf');
    ctx.fillStyle = rsGrad;
    ctx.fill();

    ctx.clip();
    if (Textures.knitPattern) {
      ctx.save();
      ctx.translate(1126, 1290);
      ctx.rotate(0.45);
      ctx.globalAlpha = 0.90;
      ctx.fillStyle = Textures.knitPattern;
      ctx.fillRect(-328, -492, 656, 984);
      ctx.restore();
    }

    // Dropped shoulder seam crease
    ctx.beginPath();
    ctx.moveTo(1180, 1016);
    ctx.quadraticCurveTo(1282, 1012, 1376, 1036);
    ctx.lineWidth = 7.4;
    ctx.strokeStyle = 'rgba(124, 122, 130, 0.34)';
    ctx.stroke();

    // Deep sculpted forearm fold shadow
    ctx.beginPath();
    ctx.moveTo(938, 1520);
    ctx.quadraticCurveTo(1056, 1500, 1164, 1425);
    ctx.lineWidth = 46;
    ctx.strokeStyle = 'rgba(120, 122, 132, 0.28)';
    ctx.filter = 'blur(16px)';
    ctx.stroke();

    // Resin-like glossy studio softbox specular sheen along outer right sleeve
    ctx.filter = 'none';
    const rsSheen = ctx.createRadialGradient(1270, 1146, 24, 1246, 1198, 282);
    rsSheen.addColorStop(0.0, 'rgba(255, 255, 255, 0.72)');
    rsSheen.addColorStop(0.46, 'rgba(255, 255, 255, 0.20)');
    rsSheen.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = rsSheen;
    ctx.fillRect(942, 900, 470, 594);
    ctx.restore();

    // Right Ribbed Wrist Cuff
    ctx.save();
    ctx.translate(930, 1663);
    ctx.rotate(0.14);
    ctx.beginPath();
    ctx.roundRect(-70, -49, 140, 106, [20, 20, 32, 32]);
    const rCuffGrad = ctx.createLinearGradient(-70, 0, 70, 0);
    rCuffGrad.addColorStop(0, '#babbc2');
    rCuffGrad.addColorStop(0.45, '#eae9e7');
    rCuffGrad.addColorStop(0.85, '#dbdadb');
    rCuffGrad.addColorStop(1, '#b6b7be');
    ctx.fillStyle = rCuffGrad;
    ctx.fill();
    ctx.clip();
    if (Textures.ribPattern) {
      ctx.fillStyle = Textures.ribPattern;
      ctx.fillRect(-78, -58, 156, 120);
    }
    ctx.restore();
  },

  /**
   * Layer 4: Smooth Porcelain Neck with Warm Peach Subsurface Chin Shadow
   */
  drawNeck(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(995, 704);
    ctx.bezierCurveTo(1000, 762, 991, 802, 975, 827);
    ctx.bezierCurveTo(1032, 856, 1122, 852, 1164, 815);
    ctx.bezierCurveTo(1142, 782, 1130, 745, 1130, 700);
    ctx.closePath();

    const neckGrad = ctx.createLinearGradient(991, 727, 1155, 811);
    neckGrad.addColorStop(0.0, '#cfa498');
    neckGrad.addColorStop(0.45, '#f2d8ce');
    neckGrad.addColorStop(0.85, '#e8c5b9');
    neckGrad.addColorStop(1.0, '#c79c90');
    ctx.fillStyle = neckGrad;
    ctx.fill();

    // Warm peach subsurface chin shadow cast onto upper neck
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(1040, 734, 98, 58, -0.1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(182, 110, 98, 0.42)';
    ctx.filter = 'blur(11px)';
    ctx.fill();
    ctx.restore();
    ctx.restore();
  },

  /**
   * Layer 5: Head Assembly — 5 Hair Depth Layers (66 Strands), Ear, Porcelain Face & Glossy Eyes
   */
  drawHeadAssembly(ctx) {
    ctx.save();
    // Subtle shy head tilt slightly toward viewer's left matching reference pose
    ctx.translate(1028, 528);
    ctx.rotate(-0.025);
    ctx.translate(-1028, -528);

    // 5A) HAIR LAYER 1: Back Nape & Lower Flaring Tips
    HAIR_L1_NAPE.forEach((lock) => drawSculptedHairLock(ctx, lock));

    // 5B) HAIR LAYER 2: Full Rear Crown Volume & Outer Silhouette Spikes
    HAIR_L2_REAR.forEach((lock) => drawSculptedHairLock(ctx, lock));

    // 5C) Softly Shaded Right Ear peeking out between side locks
    const drawEar = (ex, ey, side) => {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(side, 1);
      ctx.beginPath();
      ctx.moveTo(0, -37);
      ctx.bezierCurveTo(45, -49, 58, 8, 33, 45);
      ctx.bezierCurveTo(16, 62, -8, 54, -12, 33);
      ctx.closePath();

      const eg = ctx.createLinearGradient(-8, -30, 45, 42);
      eg.addColorStop(0, '#f4e0d8');
      eg.addColorStop(0.6, '#e3bfb2');
      eg.addColorStop(1, '#c79b8e');
      ctx.fillStyle = eg;
      ctx.fill();

      // Inner ear cartilage shadow
      ctx.beginPath();
      ctx.moveTo(8, -12);
      ctx.quadraticCurveTo(28, 4, 12, 28);
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(176, 112, 100, 0.38)';
      ctx.stroke();
      ctx.restore();
    };
    drawEar(1254, 560, 1);
    drawEar(811, 602, -1);

    // 5D) Softly Sculpted Oval Chibi-Anime Head (Porcelain-Vinyl Finish)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1008, 311);
    ctx.bezierCurveTo(1164, 307, 1245, 414, 1232, 549);
    ctx.bezierCurveTo(1220, 668, 1142, 750, 1032, 762);
    ctx.bezierCurveTo(922, 770, 844, 704, 828, 598);
    ctx.bezierCurveTo(811, 459, 868, 315, 1008, 311);
    ctx.closePath();

    // Warm matte porcelain-vinyl skin radial gradient (#f4e5de)
    const skinGrad = ctx.createRadialGradient(1060, 582, 32, 1028, 549, 276);
    skinGrad.addColorStop(0.0, '#fcf3ef');
    skinGrad.addColorStop(0.48, '#f5e4dd');
    skinGrad.addColorStop(0.84, '#e4c3b8');
    skinGrad.addColorStop(1.0, '#cda599');
    ctx.fillStyle = skinGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Soft ambient shadow cast by overlapping front bangs across forehead & upper brows
    const bangAO = ctx.createLinearGradient(0, 358, 0, 572);
    bangAO.addColorStop(0.0, 'rgba(146, 102, 92, 0.46)');
    bangAO.addColorStop(0.58, 'rgba(168, 118, 108, 0.17)');
    bangAO.addColorStop(1.0, 'rgba(168, 118, 108, 0.0)');
    ctx.fillStyle = bangAO;
    ctx.fillRect(798, 308, 472, 282);

    // Subtle matte-satin vinyl specular highlight on right cheek
    const cheekSheen = ctx.createRadialGradient(1122, 626, 4, 1122, 626, 92);
    cheekSheen.addColorStop(0, 'rgba(255, 252, 250, 0.36)');
    cheekSheen.addColorStop(1, 'rgba(255, 252, 250, 0)');
    ctx.fillStyle = cheekSheen;
    ctx.fillRect(1014, 532, 224, 195);

    // 5E) Multi-layered Subsurface Cheek Blush + Delicate Anime Blush Hatch Marks (////)
    const drawCheekBlush = (bx, by, rx, ry) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-0.12);
      ctx.scale(1, ry / rx);
      const bg = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
      bg.addColorStop(0.0, 'rgba(235, 134, 124, 0.50)');
      bg.addColorStop(0.56, 'rgba(235, 146, 136, 0.22)');
      bg.addColorStop(1.0, 'rgba(235, 146, 136, 0.0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 5 delicate tiny diagonal pink blush hatch marks
      ctx.save();
      ctx.strokeStyle = 'rgba(218, 114, 108, 0.60)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        const hx = bx + i * 10.6;
        const hy = by - i * 1.2;
        ctx.beginPath();
        ctx.moveTo(hx - 4.4, hy + 7.8);
        ctx.lineTo(hx + 4.4, hy - 7.8);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawCheekBlush(905, 643, 60, 38);
    drawCheekBlush(1142, 610, 64, 40);

    // 5F) Large, Deeply Expressive Glossy Anime Eyes
    const drawEye = (ex, ey, rx, ry, isLeft) => {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(-0.12);

      // Soft eye socket upper ambient shadow
      const sock = ctx.createRadialGradient(0, -8, rx * 0.2, 0, -4, rx * 1.48);
      sock.addColorStop(0, 'rgba(176, 126, 116, 0.25)');
      sock.addColorStop(1, 'rgba(176, 126, 116, 0)');
      ctx.fillStyle = sock;
      ctx.beginPath();
      ctx.arc(0, -4, rx * 1.48, 0, Math.PI * 2);
      ctx.fill();

      const eyeOutline = () => {
        ctx.beginPath();
        ctx.moveTo(-rx, 4);
        ctx.bezierCurveTo(-rx * 0.65, -ry - 8, rx * 0.65, -ry - 8, rx, 0);
        ctx.bezierCurveTo(rx * 0.72, ry + 4, -rx * 0.72, ry + 4, -rx, 4);
        ctx.closePath();
      };

      ctx.save();
      eyeOutline();
      ctx.clip();

      // Softly shadowed sclera beneath upper eyelids
      const scleraGrad = ctx.createLinearGradient(0, -ry, 0, ry);
      scleraGrad.addColorStop(0.0, '#beb9be');
      scleraGrad.addColorStop(0.32, '#e8e6e9');
      scleraGrad.addColorStop(1.0, '#faf8fa');
      ctx.fillStyle = scleraGrad;
      ctx.fillRect(-rx - 8, -ry - 8, rx * 2 + 16, ry * 2 + 16);

      // Layered dark-gray/taupe glossy iris (#2b2a2d top -> #7a787c luminous bottom crescent)
      const ix = isLeft ? 5.2 : -5.2;
      const iy = 3.0;
      const irx = rx * 0.69;
      const iry = ry * 0.89;

      ctx.save();
      ctx.translate(ix, iy);

      const irisGrad = ctx.createLinearGradient(0, -iry, 0, iry);
      irisGrad.addColorStop(0.0, '#2b2a2d');
      irisGrad.addColorStop(0.38, '#4a484c');
      irisGrad.addColorStop(0.74, '#7a787c');
      irisGrad.addColorStop(1.0, '#a3a1a7');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, irx, iry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Luminous lower crescent glow inside iris
      const glowGrad = ctx.createRadialGradient(0, iry * 0.48, 2, 0, iry * 0.42, irx * 0.88);
      glowGrad.addColorStop(0.0, 'rgba(222, 220, 228, 0.72)');
      glowGrad.addColorStop(0.62, 'rgba(172, 170, 180, 0.22)');
      glowGrad.addColorStop(1.0, 'rgba(172, 170, 180, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.ellipse(0, iry * 0.34, irx * 0.80, iry * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle dark outer limbal ring for glossy resin eye depth
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = 'rgba(28, 26, 30, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, 0, irx - 1.5, iry - 1.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp dark pupil
      ctx.fillStyle = '#141317';
      ctx.beginPath();
      ctx.ellipse(0, -2, irx * 0.46, iry * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      // Deep upper iris shadow cast by eyelashes
      const topIrisSh = ctx.createLinearGradient(0, -iry, 0, 0);
      topIrisSh.addColorStop(0, 'rgba(18, 17, 22, 0.72)');
      topIrisSh.addColorStop(1, 'rgba(18, 17, 22, 0)');
      ctx.fillStyle = topIrisSh;
      ctx.beginPath();
      ctx.ellipse(0, 0, irx, iry, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Multi-point studio softbox specular catchlights + subtle rim reflection
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.beginPath();
      ctx.ellipse(irx * 0.42, -iry * 0.34, irx * 0.25, iry * 0.22, -0.32, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(-irx * 0.38, iry * 0.32, irx * 0.13, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
      ctx.beginPath();
      ctx.arc(irx * 0.14, -iry * 0.56, irx * 0.08, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.ellipse(-irx * 0.14, -iry * 0.54, irx * 0.26, iry * 0.07, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Subtle lower-right rim reflection arc
      ctx.strokeStyle = 'rgba(245, 245, 252, 0.32)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, irx * 0.84, 0.25, 1.35);
      ctx.stroke();

      ctx.restore();
      ctx.restore();

      // Thick curved charcoal upper eyelash line with tapered outer corner
      ctx.beginPath();
      ctx.moveTo(-rx - 5, 6);
      ctx.bezierCurveTo(-rx * 0.65, -ry - 13, rx * 0.65, -ry - 13, rx + 8, 0);
      ctx.lineWidth = 10.2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#242024';
      ctx.stroke();

      // Delicate lower lid rim shadow
      ctx.beginPath();
      ctx.moveTo(-rx * 0.72, ry * 0.88);
      ctx.quadraticCurveTo(0, ry + 5.2, rx * 0.72, ry * 0.85);
      ctx.lineWidth = 3.0;
      ctx.strokeStyle = 'rgba(130, 96, 92, 0.42)';
      ctx.stroke();

      // Delicate upper eyelid crease
      ctx.beginPath();
      ctx.moveTo(-rx * 0.68, -ry - 17);
      ctx.quadraticCurveTo(0, -ry - 27, rx * 0.72, -ry - 17);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = 'rgba(138, 96, 88, 0.38)';
      ctx.stroke();

      ctx.restore();
    };

    drawEye(915, 586, 52.2, 44.0, true);
    drawEye(1122, 557, 58.4, 46.0, false);

    // 5G) Soft thin slightly-upturned shy taupe eyebrows peeking under the bangs
    ctx.save();
    ctx.strokeStyle = '#5c524c';
    ctx.lineWidth = 6.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(872, 520);
    ctx.quadraticCurveTo(912, 502, 950, 498);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1074, 475);
    ctx.quadraticCurveTo(1122, 471, 1164, 488);
    ctx.stroke();
    ctx.restore();

    // 5H) Tiny Sculpted Button Nose with Warm Peach Underside Shadow & Micro-Highlight
    ctx.save();
    const noseBlush = ctx.createRadialGradient(1008, 636, 4, 1008, 636, 32);
    noseBlush.addColorStop(0, 'rgba(232, 146, 134, 0.24)');
    noseBlush.addColorStop(1, 'rgba(232, 146, 134, 0)');
    ctx.fillStyle = noseBlush;
    ctx.beginPath();
    ctx.arc(1008, 636, 32, 0, Math.PI * 2);
    ctx.fill();

    const noseSh = ctx.createRadialGradient(1008, 645, 2, 1008, 645, 23);
    noseSh.addColorStop(0, 'rgba(186, 122, 110, 0.42)');
    noseSh.addColorStop(1, 'rgba(186, 122, 110, 0)');
    ctx.fillStyle = noseSh;
    ctx.beginPath();
    ctx.arc(1008, 645, 23, 0, Math.PI * 2);
    ctx.fill();

    const noseHi = ctx.createRadialGradient(1012, 632, 1, 1012, 632, 12.5);
    noseHi.addColorStop(0, 'rgba(255, 252, 250, 0.76)');
    noseHi.addColorStop(1, 'rgba(255, 252, 250, 0)');
    ctx.fillStyle = noseHi;
    ctx.beginPath();
    ctx.arc(1012, 632, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 5I) Delicate Muted-Rose Neutral / Shy Closed Mouth Line
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1012, 700);
    ctx.quadraticCurveTo(1032, 692, 1054, 696.5);
    ctx.lineWidth = 4.0;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(156, 94, 86, 0.78)';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(1022, 709);
    ctx.quadraticCurveTo(1034, 714, 1046, 708);
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = 'rgba(188, 126, 116, 0.30)';
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // End head clip
    ctx.restore(); // End head sculpt

    // 5J) HAIR LAYER 3: Side-Swept Flaring Wing Locks & Cheek-Framing Curls
    HAIR_L3_SIDES.forEach((lock) => drawSculptedHairLock(ctx, lock));

    // 5K) HAIR LAYER 4: Upper Crown Volume & Iconic Curved Top-Left Ahoge
    HAIR_L4_CROWN.forEach((lock) => drawSculptedHairLock(ctx, lock));

    // 5L) HAIR LAYER 5: Sculpted Overlapping Front Bangs Framing/Crossing Between Eyes
    HAIR_L5_BANGS.forEach((lock) => drawSculptedHairLock(ctx, lock));

    ctx.restore();
  }
};

// -----------------------------------------------------------------------


  let texturesReady = false;
  let figurineCache = null; // offscreen canvas with static original render
  let figurineCacheFailed = false;

  function ensureTextures(ctx) {
    if (texturesReady) return;
    try {
      // Always bake patterns on a stable offscreen canvas (gift canvas resizes and would invalidate patterns)
      const off = document.createElement('canvas');
      off.width = 64;
      off.height = 64;
      const octx = off.getContext('2d');
      Textures.init(octx);
      texturesReady = true;
    } catch (e) {
      console.warn('[nexx_figurine] textures', e);
    }
  }

  function ensureFigurineCache() {
    if (figurineCache || figurineCacheFailed) return figurineCache;
    try {
      ensureTextures();
      const size = 1024; // enough detail, much cheaper than 2048 every frame
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const cctx = c.getContext('2d', { alpha: true });
      if (!cctx) throw new Error('no 2d');
      // Original art is 2048-space centered content
      const s = size / 2048;
      cctx.setTransform(s, 0, 0, s, 0, 0);
      // Transparent background — gift aura is drawn by Nex
      Renderer.drawLegsAndSocks(cctx);
      Renderer.drawSweaterTorso(cctx);
      Renderer.drawArmsAndHands(cctx);
      Renderer.drawNeck(cctx);
      Renderer.drawHeadAssembly(cctx);
      figurineCache = c;
    } catch (e) {
      console.warn('[nexx_figurine] cache', e);
      figurineCacheFailed = true;
    }
    return figurineCache;
  }

  function easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }
  function easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /**
   * Box opens → femboy flies out → lands with a bounce. Loop every ~3.8s.
   * Heavy figurine is cached once so the animation never freezes.
   */
  function drawNexxFigurineGift(ctx, t) {
    const cache = ensureFigurineCache();

    const cycleLen = 4.0;
    const cycle = (t % cycleLen) / cycleLen;

    // 0.00–0.18 shake
    // 0.18–0.32 lid pops / cracks
    // 0.32–0.55 femboy launches, box shatters
    // 0.55–1.00 hold
    const shake = cycle < 0.18 ? Math.sin(cycle * 75) * (5 + cycle * 24) : 0;
    const lidT = clamp((cycle - 0.18) / 0.14, 0, 1);
    const flyT = clamp((cycle - 0.32) / 0.26, 0, 1);
    const breakT = clamp((cycle - 0.30) / 0.22, 0, 1); // box pieces scatter
    const settle = cycle >= 0.55 ? 1 : flyT;

    // Ground shadow
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 118, 78 + settle * 14, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,' + (0.16 + settle * 0.1) + ')';
    ctx.fill();
    ctx.restore();

    // ——— BOX (intact → cracks → pieces fly) ———
    const pieces = [
      { ox: -40, oy: 10, vx: -70, vy: -40, rot: -1.1 },
      { ox:  40, oy:  8, vx:  75, vy: -35, rot:  1.2 },
      { ox: -15, oy: 35, vx: -45, vy:  30, rot: -0.6 },
      { ox:  20, oy: 38, vx:  50, vy:  28, rot:  0.7 },
      { ox:   0, oy: -5, vx:  10, vy: -80, rot:  0.3 }, // lid-ish
      { ox: -55, oy: 25, vx: -90, vy:  10, rot: -1.4 },
      { ox:  55, oy: 22, vx:  95, vy:  12, rot:  1.5 }
    ];

    function drawBoxPanel(w, h, color) {
      ctx.beginPath();
      ctx.moveTo(-w / 2, -h / 2);
      ctx.lineTo(w / 2, -h / 2);
      ctx.lineTo(w / 2 - 6, h / 2);
      ctx.lineTo(-w / 2 + 6, h / 2);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#4a1c0c';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // ribbon strip
      ctx.fillStyle = '#f2d27a';
      ctx.fillRect(-8, -h / 2, 16, h);
    }

    if (breakT < 0.08) {
      // intact / shaking box
      ctx.save();
      ctx.translate(shake, 88);
      const boxGrad = ctx.createLinearGradient(-64, -41, 64, 41);
      boxGrad.addColorStop(0, '#c45a2a');
      boxGrad.addColorStop(0.45, '#e8874a');
      boxGrad.addColorStop(1, '#8f3a18');
      ctx.beginPath();
      ctx.moveTo(-64, -41); ctx.lineTo(64, -41); ctx.lineTo(54, 41); ctx.lineTo(-54, 41); ctx.closePath();
      ctx.fillStyle = boxGrad;
      ctx.fill();
      ctx.strokeStyle = '#4a1c0c';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#f2d27a';
      ctx.fillRect(-12, -41, 24, 82);
      // side
      ctx.beginPath();
      ctx.moveTo(64, -41); ctx.lineTo(90, -58); ctx.lineTo(78, 22); ctx.lineTo(54, 41); ctx.closePath();
      ctx.fillStyle = '#9a4020';
      ctx.fill();
      ctx.stroke();
      // lid still on / lifting
      ctx.save();
      ctx.translate(lidT * 40, -41 - lidT * 90);
      ctx.rotate(-lidT * 1.2);
      ctx.beginPath();
      ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.lineTo(88, -20); ctx.lineTo(-52, -20); ctx.closePath();
      const lg = ctx.createLinearGradient(0, -20, 0, 0);
      lg.addColorStop(0, '#f0a060'); lg.addColorStop(1, '#c45828');
      ctx.fillStyle = lg; ctx.fill();
      ctx.strokeStyle = '#4a1c0c'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#f2d27a'; ctx.fillRect(-14, -20, 28, 20);
      if (lidT < 0.5) {
        ctx.fillStyle = '#f5d890';
        ctx.beginPath(); ctx.ellipse(0, -28, 18, 11, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // crack lines before shatter
      if (lidT > 0.4) {
        ctx.strokeStyle = 'rgba(40,15,8,' + ((lidT - 0.4) / 0.6 * 0.85) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-20, -20); ctx.lineTo(-5, 15); ctx.lineTo(-25, 35);
        ctx.moveTo(15, -25); ctx.lineTo(25, 10); ctx.lineTo(8, 38);
        ctx.moveTo(-40, 5); ctx.lineTo(35, 8);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // shattered pieces flying
      const p = easeOutCubic(breakT);
      for (let i = 0; i < pieces.length; i++) {
        const pc = pieces[i];
        ctx.save();
        ctx.translate(pc.ox + pc.vx * p, 88 + pc.oy + pc.vy * p);
        ctx.rotate(pc.rot * p);
        ctx.globalAlpha = 1 - p * 0.75;
        const pw = 36 + (i % 3) * 8;
        const ph = 28 + (i % 2) * 10;
        const g = ctx.createLinearGradient(-pw / 2, 0, pw / 2, ph);
        g.addColorStop(0, '#e8874a');
        g.addColorStop(1, '#8f3a18');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-pw / 2, -ph / 2);
        ctx.lineTo(pw / 2, -ph / 2);
        ctx.lineTo(pw / 2 - 4, ph / 2);
        ctx.lineTo(-pw / 2 + 4, ph / 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#4a1c0c';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (i % 2 === 0) {
          ctx.fillStyle = '#f2d27a';
          ctx.fillRect(-5, -ph / 2, 10, ph);
        }
        ctx.restore();
      }
      // small debris dots
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 + t;
        const r = 20 + breakT * 70;
        ctx.save();
        ctx.globalAlpha = (1 - breakT) * 0.8;
        ctx.fillStyle = i % 2 ? '#e8874a' : '#f2d27a';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r, 88 + Math.sin(a) * r * 0.5 - breakT * 40, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // ——— FEMBOY jumps out ———
    if (settle > 0.01) {
      const e = easeOutBack(Math.min(1, settle * 1.05));
      const peak = Math.sin(Math.min(1, flyT) * Math.PI);
      const figY = (1 - e) * 55 - 25 - peak * 28;
      // Fits gift frame: ~340 units in 512 space
      const finalSize = 340;
      const size = finalSize * (0.2 + 0.8 * e);
      const figRot = (1 - e) * 0.2;

      ctx.save();
      ctx.translate(0, figY);
      ctx.rotate(figRot);

      if (cache) {
        ctx.drawImage(cache, -size / 2, -size / 2, size, size);
      } else {
        const s = size / 2048;
        ctx.scale(s, s);
        ctx.translate(-1024, -1024);
        try {
          Renderer.drawLegsAndSocks(ctx);
          Renderer.drawSweaterTorso(ctx);
          Renderer.drawArmsAndHands(ctx);
          Renderer.drawNeck(ctx);
          Renderer.drawHeadAssembly(ctx);
        } catch (err) {}
      }
      ctx.restore();
    }

    // sparkles on launch
    if (flyT > 0.05 && flyT < 0.9) {
      const sp = (flyT - 0.05) / 0.85;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + t * 1.4;
        const r = 30 + sp * 100;
        const x = Math.cos(a) * r;
        const y = -40 + Math.sin(a * 1.2) * r * 0.5 - sp * 35;
        ctx.save();
        ctx.globalAlpha = (1 - sp) * 0.9;
        ctx.fillStyle = i % 2 ? '#ffe8a0' : '#ffffff';
        ctx.beginPath();
        const sz = 2.2 + (1 - sp) * 3.2;
        for (let k = 0; k < 4; k++) {
          const ang = -Math.PI / 2 + k * Math.PI / 2;
          const px = x + Math.cos(ang) * sz;
          const py = y + Math.sin(ang) * sz;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          const mid = ang + Math.PI / 4;
          ctx.lineTo(x + Math.cos(mid) * sz * 0.35, y + Math.sin(mid) * sz * 0.35);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.save();
    ctx.font = '700 12px system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText('Фембой', 0, 142);
    ctx.restore();
  }

  global.NexGiftNexxFigurine = {
    draw: drawNexxFigurineGift,
    ensureTextures
  };
})(typeof window !== 'undefined' ? window : globalThis);
