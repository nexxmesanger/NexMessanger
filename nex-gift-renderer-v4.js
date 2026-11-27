(function(){
/*
 * Nex NFT Gifts — procedural Canvas renderer
 * No PNG/JPG/WebP/SVG assets, no external libraries.
 * Usage:
 *   import { mountNexGift } from './nex-nft-gifts.js';
 *   const stop = mountNexGift(canvasElement, 'clown_hat');
 *   // later: stop();
 */

const TAU = Math.PI * 2;
const W = 512;
const H = 512;

const NEX_GIFTS = Object.freeze([
  { id: 'heart', name: 'Сердце', rarity: 'rare' },
  { id: 'bear', name: 'Медведь', rarity: 'rare' },
  { id: 'golden_ruler', name: 'Золотая линейка', rarity: 'rare' },
  { id: 'clown_hat', name: 'Шапка шута', rarity: 'epic' },
  { id: 'cursed_vhs', name: 'Проклятая VHS', rarity: 'legendary' },
  { id: 'broken_crown', name: 'Корона наоборот', rarity: 'legendary' },
  { id: 'reverse_hourglass', name: 'Часы наоборот', rarity: 'epic' },
  { id: 'forbidden_cone', name: 'Запретный конус', rarity: 'rare' },
  { id: 'shattered_mirror', name: 'Зеркало-портал', rarity: 'epic' },
  { id: 'flip_phone', name: 'Телефон 2007', rarity: 'rare' },
  { id: 'cigar', name: 'Сигара', rarity: 'legendary' },
  { id: 'nexx_figurine', name: 'Фигурка Nexx', rarity: 'legendary' },
  { id: 'indie_portrait', name: 'Indie-портрет', rarity: 'legendary' },
]);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (v) => { const x = clamp(v, 0, 1); return x * x * (3 - 2 * x); };
const wave = (t, speed = 1, phase = 0) => Math.sin(t * speed + phase);

function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}
function rad(ctx, x0, y0, r0, x1, y1, r1, stops) {
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}
function rr(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
function poly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}
function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), 0, 0, TAU);
}
function strokePath(ctx, color, width = 1, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
}
function fillPath(ctx, fill) { ctx.fillStyle = fill; ctx.fill(); }
function shadow(ctx, color = 'rgba(0,0,0,.35)', blur = 24, x = 0, y = 16) {
  ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetX = x; ctx.shadowOffsetY = y;
}
function clearShadow(ctx) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }
function metalRivet(ctx, x, y, r = 4, tone = 'gold') {
  const colors = tone === 'silver'
    ? [[0, '#ffffff'], [.28, '#aeb8c9'], [.62, '#536174'], [1, '#202a3a']]
    : [[0, '#fff6c8'], [.24, '#f4d36d'], [.6, '#9b641d'], [1, '#4b2d14']];
  const g = rad(ctx, x - r * .35, y - r * .4, .2, x, y, r * 1.2, colors);
  ellipse(ctx, x, y, r, r); fillPath(ctx, g);
  ctx.beginPath(); ctx.arc(x - r * .28, y - r * .3, r * .18, 0, TAU); fillPath(ctx, 'rgba(255,255,255,.85)');
}
function drawFloor(ctx, glow = 'rgba(105,90,255,.24)') {
  ctx.save();
  ellipse(ctx, 0, 145, 128, 27); fillPath(ctx, rad(ctx, 0, 145, 0, 0, 145, 130, [[0, 'rgba(0,0,0,.36)'], [.55, 'rgba(0,0,0,.18)'], [1, 'rgba(0,0,0,0)']]));
  ellipse(ctx, 0, 132, 100, 19); fillPath(ctx, rad(ctx, 0, 132, 0, 0, 132, 104, [[0, glow], [1, 'rgba(0,0,0,0)']]));
  ctx.restore();
}
function drawAura(ctx, t, color = 'rgba(117,91,255,.16)') {
  ctx.save();
  ctx.globalAlpha = .65 + .12 * wave(t, 1.3);
  ellipse(ctx, 0, 0, 156 + 3 * wave(t, 1), 150 + 4 * wave(t, 1, 1));
  fillPath(ctx, rad(ctx, -10, -24, 4, 0, 0, 172, [[0, color], [1, 'rgba(0,0,0,0)']]));
  ctx.restore();
}
function sparkle(ctx, x, y, r, alpha = 1, color = '#fff4cf') {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
  const g = rad(ctx, 0, 0, 0, 0, 0, r * 2.8, [[0, color], [.24, color], [1, 'rgba(255,255,255,0)']]);
  ellipse(ctx, 0, 0, r * 2.8, r * 2.8); fillPath(ctx, g);
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(.7, r * .2); ctx.beginPath();
  ctx.moveTo(-r * 2.1, 0); ctx.lineTo(r * 2.1, 0); ctx.moveTo(0, -r * 2.1); ctx.lineTo(0, r * 2.1); ctx.stroke();
  ctx.restore();
}
function drawSparkles(ctx, t, count = 7, color = '#fff2bd') {
  for (let i = 0; i < count; i++) {
    const p = i * 2.399;
    const x = Math.cos(p + t * .18) * (112 + 14 * Math.sin(i * 3));
    const y = Math.sin(p + t * .22) * (105 + 13 * Math.cos(i * 2));
    const blink = Math.pow(Math.max(0, Math.sin(t * (1.5 + i * .12) + i * 1.7)), 5);
    if (blink > .08) sparkle(ctx, x, y, 1.8 + blink * 2.2, blink * .8, color);
  }
}
function glossySweep(ctx, x, y, w, h, t, radius = 20) {
  ctx.save();
  rr(ctx, x, y, w, h, radius); ctx.clip();
  const pos = ((t * .22) % 1.6) - .3;
  const g = lin(ctx, x + w * pos - 65, y, x + w * pos + 25, y + h, [[0, 'rgba(255,255,255,0)'], [.48, 'rgba(255,255,255,.24)'], [.55, 'rgba(255,255,255,.42)'], [1, 'rgba(255,255,255,0)']]);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.restore();
}

// 1 — Golden ruler: brushed gold body, machined bevels, etched graduations.
function drawRuler(ctx, t) {
  ctx.save(); ctx.rotate(-.43 + .045 * wave(t, .8));
  ctx.translate(0, 2 * wave(t, 1.4));
  const x = -142, y = -42, w = 284, h = 84, d = 13;
  // cast shadow and extruded lower side
  ctx.save(); shadow(ctx, 'rgba(0,0,0,.48)', 20, 2, 15);
  rr(ctx, x + 7, y + 9, w, h, 13); fillPath(ctx, lin(ctx, 0, y, 0, y + h + d, [[0, '#74501c'], [.45, '#3f260f'], [1, '#1d160e']]));
  clearShadow(ctx); ctx.restore();
  rr(ctx, x, y, w, h, 12);
  const gold = lin(ctx, x, y, x + w, y + h, [[0, '#fff2a4'], [.12, '#e8b84c'], [.28, '#fff0a0'], [.5, '#b97921'], [.72, '#f6d46f'], [.88, '#a86d1b'], [1, '#ffe8a0']]);
  shadow(ctx, 'rgba(0,0,0,.34)', 15, 0, 8); fillPath(ctx, gold); clearShadow(ctx);
  rr(ctx, x + 3, y + 3, w - 6, h - 6, 9); strokePath(ctx, 'rgba(255,250,202,.72)', 1.5);
  // brushed grain
  ctx.save(); rr(ctx, x + 5, y + 5, w - 10, h - 10, 7); ctx.clip();
  for (let i = 0; i < 38; i++) {
    const yy = y + 8 + i * 1.8;
    ctx.strokeStyle = i % 3 ? 'rgba(255,255,255,.065)' : 'rgba(91,53,12,.09)'; ctx.lineWidth = .7;
    ctx.beginPath(); ctx.moveTo(x + 8, yy); ctx.lineTo(x + w - 8, yy - 1); ctx.stroke();
  }
  ctx.restore();
  // engraved measuring marks
  for (let i = 0; i <= 28; i++) {
    const xx = x + 13 + i * 9.2;
    const len = i % 5 === 0 ? 26 : i % 2 === 0 ? 17 : 10;
    ctx.strokeStyle = 'rgba(70,43,13,.83)'; ctx.lineWidth = i % 5 === 0 ? 1.8 : 1.1;
    ctx.beginPath(); ctx.moveTo(xx, y + 9); ctx.lineTo(xx, y + 9 + len); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,238,163,.65)'; ctx.lineWidth = .65;
    ctx.beginPath(); ctx.moveTo(xx + 1, y + 9); ctx.lineTo(xx + 1, y + 8 + len); ctx.stroke();
    if (i % 5 === 0 && i < 28) {
      ctx.fillStyle = '#65400f'; ctx.font = 'bold 9px Georgia'; ctx.textAlign = 'center'; ctx.fillText(String(i * 10), xx, y + 53);
    }
  }
  // engraved name plate
  rr(ctx, -39, -5, 80, 31, 5); fillPath(ctx, lin(ctx, -39, -5, -39, 26, [[0, '#70431a'], [.25, '#d7a747'], [.5, '#684015'], [1, '#301c0b']]));
  rr(ctx, -36, -2, 74, 25, 4); fillPath(ctx, lin(ctx, -36, -2, -36, 23, [[0, '#f7d879'], [.5, '#b77a24'], [1, '#6d431b']]));
  ctx.fillStyle = '#4d2c0d'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center'; ctx.fillText('NEX  •  30 CM', 1, 14);
  metalRivet(ctx, x + 13, 0, 3.3); metalRivet(ctx, x + w - 13, 0, 3.3);
  // specular upper edge
  ctx.strokeStyle = 'rgba(255,255,221,.8)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x + 16, y + 4); ctx.quadraticCurveTo(0, y - 1, x + w - 17, y + 4); ctx.stroke();
  glossySweep(ctx, x, y, w, h, t, 12);
  ctx.restore();
}

// Premium Nex originals: soft 3D enamel, metal and plush rendered directly on Canvas.
function drawHeartPath(ctx, scale = 1, yOffset = 0) {
  ctx.beginPath();
  ctx.moveTo(0, 122 * scale + yOffset);
  ctx.bezierCurveTo(-24 * scale, 101 * scale + yOffset, -143 * scale, 34 * scale + yOffset, -143 * scale, -49 * scale + yOffset);
  ctx.bezierCurveTo(-143 * scale, -125 * scale + yOffset, -53 * scale, -153 * scale + yOffset, 0, -88 * scale + yOffset);
  ctx.bezierCurveTo(53 * scale, -153 * scale + yOffset, 143 * scale, -125 * scale + yOffset, 143 * scale, -49 * scale + yOffset);
  ctx.bezierCurveTo(143 * scale, 34 * scale + yOffset, 24 * scale, 101 * scale + yOffset, 0, 122 * scale + yOffset);
  ctx.closePath();
}

function drawHeart(ctx, t) {
  ctx.save();
  ctx.rotate(.018 * wave(t, .8));
  ctx.translate(0, 1.5 * wave(t, 1.1));

  // Deep gold shell and raised rim.
  drawHeartPath(ctx, 1, 8);
  shadow(ctx, 'rgba(0,0,0,.48)', 24, 0, 15);
  fillPath(ctx, lin(ctx, -135, -145, 137, 130, [[0, '#fff4bd'], [.16, '#eab94c'], [.36, '#8a4c13'], [.55, '#f9d66b'], [.76, '#a35b18'], [1, '#4b260d']]));
  clearShadow(ctx);
  drawHeartPath(ctx, .94, 1);
  fillPath(ctx, lin(ctx, -128, -132, 127, 124, [[0, '#fff1a1'], [.18, '#ffd45a'], [.45, '#b66b19'], [.67, '#ffdc69'], [1, '#7b3b12']]));
  strokePath(ctx, 'rgba(255,250,203,.92)', 3.2);

  // Pink enamel heart inset with dark ruby edge.
  drawHeartPath(ctx, .835, -1);
  fillPath(ctx, lin(ctx, -105, -112, 105, 117, [[0, '#ff9fcf'], [.18, '#f13c98'], [.43, '#a90d65'], [.68, '#ee4c9a'], [.88, '#75104e'], [1, '#390c32']]));
  strokePath(ctx, '#6d1747', 5);
  drawHeartPath(ctx, .79, -3);
  strokePath(ctx, 'rgba(255,210,239,.8)', 2.2);

  // Enamel facets and broad studio highlights.
  ctx.save(); drawHeartPath(ctx, .78, -3); ctx.clip();
  const shine = lin(ctx, -110, -120, 110, 125, [[0, 'rgba(255,255,255,.48)'], [.23, 'rgba(255,255,255,.12)'], [.55, 'rgba(255,255,255,0)'], [1, 'rgba(54,0,42,.22)']]);
  ctx.fillStyle = shine; ctx.fillRect(-145, -160, 290, 300);
  ctx.beginPath(); ctx.ellipse(-54, -74, 44, 15, -.55, 0, TAU); fillPath(ctx, 'rgba(255,255,255,.27)');
  ctx.beginPath(); ctx.ellipse(70, -48, 21, 8, -.6, 0, TAU); fillPath(ctx, 'rgba(255,255,255,.22)');
  ctx.restore();

  // Gold central bezel with a luminous rose-cut gem.
  ellipse(ctx, 0, -8, 48, 48); fillPath(ctx, rad(ctx, -15, -28, 2, 0, -8, 53, [[0, '#fff9ca'], [.2, '#f9d970'], [.48, '#bd711e'], [.72, '#71360f'], [1, '#3c1b10']]));
  ellipse(ctx, 0, -8, 39, 39); fillPath(ctx, lin(ctx, -30, -47, 33, 31, [[0, '#fff3a7'], [.3, '#d99826'], [.54, '#fff0a0'], [.8, '#9b5418'], [1, '#f8d46b']]));
  ellipse(ctx, 0, -8, 31, 31); fillPath(ctx, rad(ctx, -10, -22, 1, 0, -8, 34, [[0, '#ffe6fa'], [.2, '#ff83d2'], [.48, '#dc1a94'], [.75, '#8d075f'], [1, '#4b083f']]));
  // Gem facets.
  poly(ctx, [[0,-37],[17,-20],[10,10],[0,21],[-10,10],[-17,-20]]);
  fillPath(ctx, lin(ctx, -17, -37, 17, 20, [[0, 'rgba(255,255,255,.65)'], [.26, 'rgba(255,186,235,.16)'], [.55, 'rgba(105,0,82,.2)'], [1, 'rgba(255,255,255,.2)']]));
  strokePath(ctx, 'rgba(255,199,237,.6)', 1.2);
  ellipse(ctx, -10, -23, 8, 4); fillPath(ctx, 'rgba(255,255,255,.78)');

  // Three tiny jewel studs across the shoulders.
  const studs = [[-78,-42,'#6fe8ff'], [78,-42,'#7effb2'], [0,78,'#ffd16a']];
  for (const [x,y,c] of studs) {
    ellipse(ctx, x, y, 13, 13); fillPath(ctx, rad(ctx, x-4, y-5, 1, x, y, 15, [[0, '#fff7d5'], [.25, '#e9b64d'], [.65, '#7b3b14'], [1, '#34170d']]));
    ellipse(ctx, x, y, 8, 8); fillPath(ctx, rad(ctx, x-3, y-3, 1, x, y, 9, [[0, '#fff'], [.24, c], [.7, c], [1, '#24334a']]));
    ellipse(ctx, x-2.5, y-3, 2.4, 2.1); fillPath(ctx, 'rgba(255,255,255,.86)');
  }

  // Top crown-like loop, gold beads and tiny engraved accents.
  ctx.save(); ctx.strokeStyle = '#9b581b'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-26,-81); ctx.quadraticCurveTo(-22,-111,0,-112); ctx.quadraticCurveTo(25,-111,27,-81); ctx.stroke();
  ctx.strokeStyle = '#ffe99a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-25,-83); ctx.quadraticCurveTo(-20,-105,0,-106); ctx.quadraticCurveTo(20,-105,25,-83); ctx.stroke(); ctx.restore();
  for (const x of [-25,0,25]) metalRivet(ctx, x, -83, 5.5, 'gold');
  ctx.strokeStyle = 'rgba(255,241,175,.72)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-92,28); ctx.quadraticCurveTo(-55,67,-22,82); ctx.moveTo(92,28); ctx.quadraticCurveTo(55,67,22,82); ctx.stroke();
  sparkle(ctx, -76, -87, 4, .75, '#fff8d8'); sparkle(ctx, 91, -15, 3, .7, '#fff0bd');
  ctx.restore();
}

function drawBear(ctx, t) {
  ctx.save();
  ctx.rotate(.012 * wave(t, .75));
  const breathe = 1 + .012 * wave(t, 1.1);

  // Feet and body shadow.
  ctx.save(); shadow(ctx, 'rgba(0,0,0,.42)', 23, 0, 15);
  ellipse(ctx, -48, 111, 53, 35); fillPath(ctx, lin(ctx, -88, 82, -16, 145, [[0, '#dba66d'], [.38, '#9c5e35'], [.72, '#633b2c'], [1, '#3b2630']]));
  ellipse(ctx, 48, 111, 53, 35); fillPath(ctx, lin(ctx, 16, 82, 88, 145, [[0, '#e9b77f'], [.38, '#aa6940'], [.72, '#69402e'], [1, '#3b2630']]));
  clearShadow(ctx); ctx.restore();
  for (const x of [-48,48]) {
    ellipse(ctx, x, 119, 26, 17); fillPath(ctx, rad(ctx, x-8, 112, 1, x, 119, 28, [[0, '#f3c58f'], [.4, '#d58e58'], [1, '#8d4b35']]));
    ellipse(ctx, x, 120, 10, 7); fillPath(ctx, 'rgba(116,57,51,.42)');
    for (let k=-1;k<=1;k++) { ellipse(ctx, x+k*7, 111, 2.2, 3.4); fillPath(ctx, 'rgba(255,232,193,.8)'); }
  }

  // Round plush torso.
  ctx.save(); ctx.scale(1,breathe);
  ellipse(ctx, 0, 45, 88, 100);
  shadow(ctx, 'rgba(0,0,0,.32)', 17, 0, 10);
  fillPath(ctx, rad(ctx, -35, -4, 2, 0, 48, 112, [[0, '#f9d59f'], [.24, '#dca46a'], [.52, '#a96640'], [.8, '#704131'], [1, '#3e2930']]));
  clearShadow(ctx); strokePath(ctx, '#56342e', 5);
  // Stitched belly patch.
  ellipse(ctx, 0, 67, 55, 63); fillPath(ctx, rad(ctx, -17, 38, 2, 0, 67, 68, [[0, '#ffe7bd'], [.5, '#d8a16c'], [1, '#9e6649']]));
  strokePath(ctx, 'rgba(104,60,47,.65)', 2.3);
  ctx.setLineDash([3,5]); ellipse(ctx, 0, 67, 48, 56); strokePath(ctx, 'rgba(255,225,182,.68)', 1.6); ctx.setLineDash([]);
  ctx.restore();

  // Short rounded arms that hug the belly.
  const armLift = 3 * wave(t, 1.2, .4);
  ctx.save(); ctx.rotate(-.08 + .012 * wave(t,1.3));
  ctx.beginPath(); ctx.moveTo(-73,2); ctx.bezierCurveTo(-104,-18,-112,24,-81,54); ctx.bezierCurveTo(-58,77,-25,70,-13,49); ctx.bezierCurveTo(-34,28,-52,12,-73,2); ctx.closePath();
  fillPath(ctx, rad(ctx, -81, 3, 1, -64, 37, 73, [[0, '#ffe0ad'], [.25, '#dba16b'], [.65, '#9c5e3b'], [1, '#623a31']])); strokePath(ctx, '#5b362e', 4);
  ctx.beginPath(); ctx.moveTo(73,2); ctx.bezierCurveTo(104,-18,112,24,81,54); ctx.bezierCurveTo(58,77,25,70,13,49); ctx.bezierCurveTo(34,28,52,12,73,2); ctx.closePath();
  fillPath(ctx, rad(ctx, 81, 3, 1, 64, 37, 73, [[0, '#ffe4b9'], [.25, '#dda36e'], [.65, '#9c5e3b'], [1, '#623a31']])); strokePath(ctx, '#5b362e', 4);
  ctx.restore();
  // Paw finger seams.
  ctx.strokeStyle='rgba(255,224,184,.7)';ctx.lineWidth=2;ctx.lineCap='round';
  for(const s of [-1,1]) for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(s*(72+i*7),43);ctx.quadraticCurveTo(s*(77+i*7),52,s*(74+i*7),58);ctx.stroke();}

  // Head and ears: layered plush shapes with warm inner fabric.
  ctx.save(); ctx.translate(0, -5 * wave(t,.9,1));
  for (const s of [-1,1]) {
    ctx.save(); ctx.translate(s*68,-122); ctx.rotate(s*.2);
    ellipse(ctx,0,0,36,39); fillPath(ctx,rad(ctx,-12,-16,1,0,0,43,[[0,'#ffdfae'],[.32,'#d99b60'],[.7,'#96583b'],[1,'#56342e']]));strokePath(ctx,'#56342e',4);
    ellipse(ctx,0,1,21,24);fillPath(ctx,rad(ctx,-7,-7,1,0,0,25,[[0,'#f8c5a0'],[.55,'#c77d66'],[1,'#8e4e45']]));
    ellipse(ctx,-7,-13,9,5);fillPath(ctx,'rgba(255,255,255,.18)');
    ctx.restore();
  }
  ellipse(ctx,0,-63,91,83);
  shadow(ctx,'rgba(0,0,0,.32)',18,0,9);
  fillPath(ctx,rad(ctx,-31,-101,2,0,-61,103,[[0,'#fff0c9'],[.22,'#e7b77e'],[.5,'#bd8051'],[.78,'#865039'],[1,'#4e3030']]));clearShadow(ctx);strokePath(ctx,'#56342e',5);
  // Soft forehead glow.
  ctx.beginPath();ctx.ellipse(-27,-108,38,12,-.45,0,TAU);fillPath(ctx,'rgba(255,246,218,.35)');
  // Eyes with glassy catchlights.
  for(const x of [-34,34]){
    ellipse(ctx,x,-76,8.5,11);fillPath(ctx,rad(ctx,x-2,-80,1,x,-76,12,[[0,'#51404a'],[.45,'#241e2a'],[1,'#090d18']]));
    ellipse(ctx,x-2.6,-80,2.7,3.2);fillPath(ctx,'#fff');ellipse(ctx,x+3,-73,1.5,1.7);fillPath(ctx,'rgba(255,255,255,.7)');
  }
  // Muzzle and tiny nose.
  ellipse(ctx,0,-39,38,28);fillPath(ctx,rad(ctx,-10,-49,1,0,-38,42,[[0,'#fff0d6'],[.48,'#e8c49b'],[1,'#b27b61']]));
  ellipse(ctx,0,-49,12,8);fillPath(ctx,rad(ctx,-4,-53,1,0,-48,14,[[0,'#66505a'],[.45,'#302b38'],[1,'#111522']]));
  ellipse(ctx,-3,-53,3.5,2);fillPath(ctx,'rgba(255,255,255,.78)');
  ctx.strokeStyle='#69413c';ctx.lineWidth=2.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-42);ctx.lineTo(0,-32);ctx.quadraticCurveTo(-8,-25,-14,-31);ctx.moveTo(0,-32);ctx.quadraticCurveTo(8,-25,14,-31);ctx.stroke();
  // Blushed cheeks.
  for(const x of [-57,57]){ellipse(ctx,x,-41,11,6);fillPath(ctx,'rgba(240,116,119,.24)');}
  ctx.restore();

  // Nex signature scarf and medallion.
  ctx.beginPath();ctx.moveTo(-68,-5);ctx.quadraticCurveTo(0,31,68,-5);ctx.quadraticCurveTo(56,15,0,17);ctx.quadraticCurveTo(-54,15,-68,-5);ctx.closePath();
  fillPath(ctx,lin(ctx,-60,-5,60,18,[[0,'#75e8ed'],[.22,'#2585a8'],[.58,'#14506f'],[1,'#0d2946']]));strokePath(ctx,'#234257',3);
  ctx.beginPath();ctx.moveTo(39,7);ctx.lineTo(57,48);ctx.quadraticCurveTo(40,44,28,22);ctx.closePath();fillPath(ctx,lin(ctx,30,8,56,48,[[0,'#4dd7df'],[.5,'#1d7797'],[1,'#123c5d']]));strokePath(ctx,'#234257',2);
  ellipse(ctx,0,42,15,15);fillPath(ctx,rad(ctx,-5,37,1,0,42,17,[[0,'#fff5c7'],[.26,'#f4cf67'],[.65,'#a96a24'],[1,'#4d2b19']]));
  ellipse(ctx,0,42,10,10);fillPath(ctx,lin(ctx,-8,34,8,50,[[0,'#b7fff5'],[.4,'#37acb9'],[1,'#11445f']]));
  ctx.fillStyle='#f6ffff';ctx.font='900 10px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',0,42);ctx.textBaseline='alphabetic';
  // Fine stitch accents around scarf and plush surface.
  ctx.strokeStyle='rgba(215,255,255,.75)';ctx.lineWidth=1.2;ctx.setLineDash([2,4]);ctx.beginPath();ctx.moveTo(-52,3);ctx.quadraticCurveTo(0,24,52,3);ctx.stroke();ctx.setLineDash([]);
  sparkle(ctx,-78,-115,3.4,.7,'#fff1d2');sparkle(ctx,78,-97,2.8,.7,'#d8fbff');
  ctx.restore();
}

function drawBell(ctx, x, y, r, t, phase) {
  ctx.save();ctx.translate(x,y);ctx.rotate(.2*wave(t,3,phase));
  // Small pear-shaped bell with a bright shoulder and a dark sound opening.
  ctx.beginPath();ctx.moveTo(-r*.58,-r*.55);ctx.quadraticCurveTo(-r*.63,-r*.98,0,-r);ctx.quadraticCurveTo(r*.64,-r*.98,r*.58,-r*.55);ctx.bezierCurveTo(r*.48,-r*.12,r*.72,r*.35,r*.9,r*.55);ctx.quadraticCurveTo(0,r*.78,-r*.9,r*.55);ctx.bezierCurveTo(-r*.72,r*.35,-r*.48,-r*.12,-r*.58,-r*.55);ctx.closePath();
  fillPath(ctx,lin(ctx,-r,-r,r,r,[[0,'#fff9cb'],[.18,'#ffdf72'],[.42,'#d99628'],[.68,'#8a4716'],[.84,'#f8cb58'],[1,'#48200e']]));strokePath(ctx,'#6a3514',1.8);
  ctx.beginPath();ctx.ellipse(0,r*.55,r*.9,r*.23,0,0,TAU);fillPath(ctx,lin(ctx,0,r*.32,0,r*.78,[[0,'#fff0a2'],[.35,'#b86a1d'],[1,'#54260f']]));
  ctx.beginPath();ctx.ellipse(0,r*.56,r*.42,r*.095,0,0,TAU);fillPath(ctx,'#3b1e16');
  ellipse(ctx,-r*.23,-r*.48,r*.18,r*.25);fillPath(ctx,'rgba(255,255,255,.62)');
  metalRivet(ctx,0,-r*.78,r*.17,'gold');
  ctx.restore();
}

function drawJesterHorn(ctx, side, t, palette) {
  ctx.save();
  const sway = 4.5 * wave(t, 1.45, side * .8);
  ctx.translate(side * 1.2, 0);
  ctx.beginPath();
  if (side === -1) {
    ctx.moveTo(-103, 23);
    ctx.bezierCurveTo(-143 + sway, -8, -176 + sway, -74, -153 + sway, -137);
    ctx.bezierCurveTo(-143 + sway, -165, -117, -169, -101, -146);
    ctx.bezierCurveTo(-80, -116, -91, -67, -69, -25);
    ctx.quadraticCurveTo(-55, 0, -38, 13);
  } else {
    ctx.moveTo(103, 23);
    ctx.bezierCurveTo(143 + sway, -8, 176 + sway, -74, 153 + sway, -137);
    ctx.bezierCurveTo(143 + sway, -165, 117, -169, 101, -146);
    ctx.bezierCurveTo(80, -116, 91, -67, 69, -25);
    ctx.quadraticCurveTo(55, 0, 38, 13);
  }
  ctx.closePath();
  shadow(ctx,'rgba(0,0,0,.38)',18,0,10);
  fillPath(ctx,lin(ctx,-155,-165,side*152,62,palette));clearShadow(ctx);
  strokePath(ctx,'rgba(32,19,55,.92)',4.5);
  // Raised satin highlight follows the curved fabric.
  ctx.beginPath();
  if(side===-1){ctx.moveTo(-143,-123);ctx.bezierCurveTo(-151,-77,-124,-27,-91,3);}
  else{ctx.moveTo(143,-123);ctx.bezierCurveTo(151,-77,124,-27,91,3);}
  strokePath(ctx,'rgba(255,255,255,.48)',8,.78);
  ctx.beginPath();
  if(side===-1){ctx.moveTo(-134,-117);ctx.bezierCurveTo(-137,-80,-119,-40,-101,-19);}
  else{ctx.moveTo(134,-117);ctx.bezierCurveTo(137,-80,119,-40,101,-19);}
  strokePath(ctx,'rgba(255,239,202,.55)',2);
  ctx.restore();
}

function drawClownHat(ctx, t) {
  // Refined three-point jester cap: tapered velvet horns, a soft crown,
  // restrained gold embroidery and three articulated bells.
  ctx.save();
  ctx.rotate(.012 * wave(t, .7));

  const leftSway = 3.2 * wave(t, 1.15, .3);
  const rightSway = 3.2 * wave(t, 1.15, 2.1);
  const centerSway = 2.0 * wave(t, 1.0, 1.4);

  function velvetHorn(side, sway, colors) {
    ctx.save();
    ctx.translate(side * 1.5, 0);
    ctx.beginPath();
    if (side < 0) {
      ctx.moveTo(-73, 31);
      ctx.bezierCurveTo(-111, 13, -145, -28, -151 + sway, -79);
      ctx.bezierCurveTo(-158 + sway, -119, -143 + sway, -148, -119 + sway, -147);
      ctx.bezierCurveTo(-97 + sway, -145, -95, -111, -101, -80);
      ctx.bezierCurveTo(-106, -48, -91, -8, -54, 15);
    } else {
      ctx.moveTo(73, 31);
      ctx.bezierCurveTo(111, 13, 145, -28, 151 + sway, -79);
      ctx.bezierCurveTo(158 + sway, -119, 143 + sway, -148, 119 + sway, -147);
      ctx.bezierCurveTo(97 + sway, -145, 95, -111, 101, -80);
      ctx.bezierCurveTo(106, -48, 91, -8, 54, 15);
    }
    ctx.closePath();
    shadow(ctx, 'rgba(0,0,0,.42)', 18, 0, 10);
    fillPath(ctx, lin(ctx, side < 0 ? -158 : 62, -151, side < 0 ? -48 : 158, 38, colors));
    clearShadow(ctx);
    strokePath(ctx, 'rgba(20,18,42,.92)', 4);
    // Long satin reflection, narrower than the old broad white stripe.
    ctx.beginPath();
    if (side < 0) {
      ctx.moveTo(-140 + sway, -119);
      ctx.bezierCurveTo(-148 + sway, -79, -125, -30, -85, -1);
    } else {
      ctx.moveTo(140 + sway, -119);
      ctx.bezierCurveTo(148 + sway, -79, 125, -30, 85, -1);
    }
    strokePath(ctx, 'rgba(255,255,255,.32)', 5.5, .82);
    ctx.restore();
  }

  // Back horns first, so the crown sits naturally over their roots.
  velvetHorn(-1, leftSway, [[0,'#e8faff'],[.18,'#70d6e8'],[.48,'#267ea8'],[.78,'#204b78'],[1,'#172744']]);
  velvetHorn(1, rightSway, [[0,'#ffe9fa'],[.18,'#ed9ad4'],[.48,'#a84b9b'],[.78,'#63336f'],[1,'#2b1d45']]);

  // Center horn: elegant curved peak rather than a straight oversized spike.
  ctx.save();
  ctx.translate(0, 2 * wave(t, .9, 1.2));
  ctx.beginPath();
  ctx.moveTo(-36, 27);
  ctx.bezierCurveTo(-48, -18, -42, -93, -20 + centerSway, -151);
  ctx.bezierCurveTo(-11, -177, 14, -187, 29, -166);
  ctx.bezierCurveTo(46, -137, 27, -91, 29, -48);
  ctx.bezierCurveTo(30, -10, 39, 13, 36, 27);
  ctx.closePath();
  shadow(ctx, 'rgba(0,0,0,.42)', 20, 0, 10);
  fillPath(ctx, lin(ctx, -24, -182, 38, 35, [[0,'#fff0c4'],[.14,'#f4c86b'],[.34,'#d94c76'],[.65,'#8e2f69'],[1,'#351d4c']]));
  clearShadow(ctx);
  strokePath(ctx, 'rgba(35,18,53,.95)', 4);
  ctx.beginPath();
  ctx.moveTo(-10, -151);
  ctx.bezierCurveTo(-22, -106, -10, -60, -11, -18);
  strokePath(ctx, 'rgba(255,255,255,.42)', 6);
  ctx.beginPath();
  ctx.moveTo(12, -153);
  ctx.bezierCurveTo(23, -107, 9, -64, 17, -23);
  strokePath(ctx, 'rgba(255,222,174,.42)', 2);
  ctx.restore();

  // Rounded crown cap with deep midnight velvet and soft top lighting.
  ctx.beginPath();
  ctx.moveTo(-105, 23);
  ctx.bezierCurveTo(-104, -25, -62, -55, -17, -55);
  ctx.bezierCurveTo(35, -61, 93, -35, 105, 23);
  ctx.bezierCurveTo(91, 65, 48, 82, 0, 82);
  ctx.bezierCurveTo(-49, 82, -91, 64, -105, 23);
  ctx.closePath();
  shadow(ctx, 'rgba(0,0,0,.48)', 20, 0, 12);
  fillPath(ctx, rad(ctx, -39, -33, 2, 0, 25, 137, [[0,'#9871c5'],[.22,'#60418d'],[.52,'#382653'],[.82,'#21182f'],[1,'#120f20']]));
  clearShadow(ctx);
  strokePath(ctx, 'rgba(17,12,31,.96)', 5);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(-31, -23, 39, 13, -.22, 0, TAU);
  fillPath(ctx, 'rgba(255,255,255,.12)');
  ctx.restore();

  // Tailored gold piping along the cap edge.
  ctx.beginPath();
  ctx.moveTo(-103, 18);
  ctx.bezierCurveTo(-66, 47, -31, 51, 0, 45);
  ctx.bezierCurveTo(34, 51, 70, 46, 103, 18);
  strokePath(ctx, '#6d421d', 10);
  strokePath(ctx, lin(ctx, -104, 18, 104, 48, [[0,'#fff0a8'],[.22,'#c1832c'],[.5,'#fff0a8'],[.78,'#b36e24'],[1,'#fff2bb']]), 6);
  ctx.beginPath();
  ctx.moveTo(-93, 26);
  ctx.quadraticCurveTo(0, 61, 93, 26);
  strokePath(ctx, 'rgba(255,255,255,.5)', 1.6);

  // Gold braided seam with very small evenly spaced stitches.
  for (let i = 0; i < 15; i++) {
    const x = -84 + i * 12;
    const y = 33 + 13 * (1 - Math.pow(x / 96, 2));
    ctx.beginPath();
    ctx.moveTo(x, y - 2);
    ctx.lineTo(x + 2.5, y + 2);
    strokePath(ctx, 'rgba(83,43,22,.72)', 1.2);
  }

  // Jewel set into a small gold bezel, not an oversized button.
  ellipse(ctx, 0, 40, 17, 18);
  fillPath(ctx, rad(ctx, -5, 32, 1, 0, 40, 20, [[0,'#fff7cd'],[.26,'#e7bd60'],[.64,'#9b5b20'],[1,'#492713']]));
  ellipse(ctx, 0, 39, 11, 12);
  fillPath(ctx, lin(ctx, -8, 29, 8, 51, [[0,'#e9fbff'],[.18,'#73d8ed'],[.5,'#397fb8'],[.85,'#24416d'],[1,'#121d3b']]));
  ellipse(ctx, -3, 34, 2.8, 3.2);
  fillPath(ctx, 'rgba(255,255,255,.88)');

  // Fine cords and three articulated bells. Each bell has its own sway.
  ctx.save();
  ctx.strokeStyle = '#b27a36';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-138 + leftSway, -132);
  ctx.quadraticCurveTo(-150 + leftSway, -120, -147 + leftSway, -110);
  ctx.moveTo(138 + rightSway, -132);
  ctx.quadraticCurveTo(150 + rightSway, -120, 147 + rightSway, -110);
  ctx.moveTo(4 + centerSway, -174);
  ctx.quadraticCurveTo(5 + centerSway, -160, 4 + centerSway, -151);
  ctx.stroke();
  ctx.restore();
  drawBell(ctx, -147 + leftSway, -99, 13.5, t, .45);
  drawBell(ctx, 147 + rightSway, -99, 13.5, t, 1.8);
  drawBell(ctx, 4 + centerSway, -143, 15, t, 2.6);

  // Tiny embroidered diamonds and restrained glints.
  for (const [x, y, color] of [[-67, 1, '#e8fdff'], [67, 1, '#ffe4f4'], [0, -22, '#ffe8a2']]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    rr(ctx, -4.1, -4.1, 8.2, 8.2, 1.8);
    fillPath(ctx, color);
    strokePath(ctx, 'rgba(255,255,255,.65)', .8);
    ctx.restore();
  }
  sparkle(ctx, -92, -74, 2.8, .58, '#dffaff');
  sparkle(ctx, 94, -70, 2.8, .58, '#ffe5f5');
  sparkle(ctx, 0, -177, 3.1, .7, '#fff0bd');
  ctx.restore();
}

// 3 — VHS: molded plastic, recessed windows, reels, cassette screws and magnetic tape.
function drawVHS(ctx, t) {
  ctx.save(); ctx.rotate(-.18 + .025 * wave(t, .7));
  const x = -137, y = -92, w = 274, h = 184;
  ctx.save(); shadow(ctx, 'rgba(0,0,0,.5)', 24, 0, 18);
  rr(ctx, x + 7, y + 11, w, h, 17); fillPath(ctx, lin(ctx, x, y, x + 20, y + h, [[0, '#171b2a'], [.5, '#080d18'], [1, '#02050d']])); clearShadow(ctx); ctx.restore();
  rr(ctx, x, y, w, h, 16); fillPath(ctx, lin(ctx, x, y, x + w, y + h, [[0, '#536074'], [.13, '#202a3e'], [.35, '#101827'], [.73, '#273449'], [1, '#080e19']]));
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 13); strokePath(ctx, 'rgba(193,215,244,.58)', 1.3);
  // top label
  rr(ctx, x + 14, y + 13, w - 28, 48, 7); fillPath(ctx, lin(ctx, x, y + 13, x, y + 62, [[0, '#eee7d2'], [.55, '#b9bdc6'], [1, '#6a7180']]));
  ctx.fillStyle = '#1c2435'; ctx.font = '900 17px Arial'; ctx.textAlign = 'left'; ctx.fillText('NEX   •   AFTER HOURS', x + 25, y + 34);
  ctx.fillStyle = '#4a5364'; ctx.font = 'bold 8px Arial'; ctx.fillText('HI-FI  /  CHROME EDITION  /  2007', x + 25, y + 49);
  // dark reel window
  rr(ctx, x + 20, y + 70, w - 40, 88, 10); fillPath(ctx, lin(ctx, 0, y + 70, 0, y + 158, [[0, '#0c111d'], [.5, '#030710'], [1, '#171b2a']]));
  strokePath(ctx, 'rgba(131,172,212,.5)', 2);
  // tape and hubs
  ctx.save(); ctx.beginPath(); rr(ctx, x + 22, y + 72, w - 44, 84, 8); ctx.clip();
  ctx.strokeStyle = 'rgba(203,119,255,.82)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x + 92, y + 111); ctx.bezierCurveTo(x + 111, y + 66, x + 159, y + 66, x + 182, y + 111); ctx.stroke();
  ctx.strokeStyle = 'rgba(80,224,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 92, y + 111); ctx.bezierCurveTo(x + 111, y + 66, x + 159, y + 66, x + 182, y + 111); ctx.stroke();
  for (const cx of [x + 80, x + 194]) {
    const a = t * 1.1;
    ctx.save(); ctx.translate(cx, y + 113); ctx.rotate(a);
    ellipse(ctx, 0, 0, 26, 26); fillPath(ctx, rad(ctx, -7, -9, 1, 0, 0, 28, [[0, '#e5e9f2'], [.18, '#7b8ba2'], [.42, '#2d394d'], [.78, '#111827'], [1, '#02050c']]));
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU); strokePath(ctx, 'rgba(255,255,255,.56)', 1.4);
    for (let k = 0; k < 6; k++) { ctx.save(); ctx.rotate(k * TAU / 6); rr(ctx, -3, -17, 6, 11, 2); fillPath(ctx, '#121b2b'); ctx.restore(); }
    ellipse(ctx, 0, 0, 5, 5); fillPath(ctx, '#b5c5d8'); ctx.restore();
  }
  ctx.restore();
  // lower label stripe and screws
  rr(ctx, x + 22, y + 164, 100, 8, 3); fillPath(ctx, lin(ctx, x, y, x, y + 180, [[0, '#a6d9ee'], [.5, '#4c86b6'], [1, '#243a5d']]));
  for (const [sx, sy] of [[x + 13, y + 13], [x + w - 13, y + 13], [x + 13, y + h - 13], [x + w - 13, y + h - 13]]) metalRivet(ctx, sx, sy, 3, 'silver');
  ctx.fillStyle = 'rgba(255,255,255,.58)'; ctx.font = 'bold 9px Arial'; ctx.textAlign = 'right'; ctx.fillText('T-120', x + w - 23, y + 174);
  glossySweep(ctx, x, y, w, h, t, 16);
  ctx.restore();
}

// 4 — Crown: sculpted gold, dark enamel, floating broken tips and gemstones.
function drawCrown(ctx, t) {
  ctx.save(); ctx.rotate(.025 * wave(t, .8));
  const bob = 3 * wave(t, 1.4); ctx.translate(0, bob);
  // floating shard
  ctx.save(); ctx.translate(95, -109 + 5 * wave(t, 1.3, 1)); ctx.rotate(.18 * wave(t, 1.4));
  poly(ctx, [[-13, 14], [0, -31], [18, 4], [4, 24]]); fillPath(ctx, lin(ctx, -13, -25, 18, 20, [[0, '#fff3a7'], [.3, '#e6b94c'], [.65, '#8b4f17'], [1, '#fff0a5']]));
  strokePath(ctx, 'rgba(255,255,220,.8)', 1.5); ctx.restore();
  // band extruded
  ctx.save(); shadow(ctx, 'rgba(0,0,0,.4)', 22, 0, 12);
  ctx.beginPath(); ctx.moveTo(-119, 30); ctx.lineTo(119, 30); ctx.lineTo(105, 97); ctx.quadraticCurveTo(0, 122, -105, 97); ctx.closePath();
  fillPath(ctx, lin(ctx, -100, 30, 100, 110, [[0, '#6b3b0d'], [.25, '#f8d96b'], [.5, '#8a4c14'], [.77, '#e9b64d'], [1, '#4d270d']])); clearShadow(ctx); ctx.restore();
  // crown silhouette
  poly(ctx, [[-119, 33], [-139, -59], [-78, -18], [-48, -118], [-8, -39], [40, -132], [65, -26], [127, -75], [111, 39]]);
  fillPath(ctx, lin(ctx, -120, -110, 110, 73, [[0, '#fff4b3'], [.13, '#f6d66b'], [.32, '#9b5b19'], [.48, '#ffdf74'], [.68, '#925012'], [.86, '#f4ca59'], [1, '#5e310d']]));
  strokePath(ctx, 'rgba(255,247,188,.9)', 2.4);
  // enamel insets
  poly(ctx, [[-104, -5], [-80, -28], [-57, 55], [-100, 55]]); fillPath(ctx, lin(ctx, -98, -20, -60, 54, [[0, '#2bdbeb'], [.45, '#1b4e9e'], [1, '#11183d']]));
  poly(ctx, [[-30, -37], [-7, -18], [0, 50], [-48, 50]]); fillPath(ctx, lin(ctx, -30, -30, 0, 50, [[0, '#d45af2'], [.5, '#6922a8'], [1, '#221044']]));
  poly(ctx, [[18, -38], [40, -82], [60, 51], [8, 51]]); fillPath(ctx, lin(ctx, 15, -72, 60, 50, [[0, '#ff6b95'], [.5, '#9e164d'], [1, '#390e2a']]));
  // jewel at centre
  ctx.save(); ctx.translate(0, 18); poly(ctx, [[0, -25], [22, -7], [15, 20], [0, 31], [-15, 20], [-22, -7]]);
  fillPath(ctx, lin(ctx, -18, -25, 18, 28, [[0, '#eaffff'], [.2, '#4be4ff'], [.47, '#2762df'], [.78, '#13286d'], [1, '#88efff']]));
  strokePath(ctx, 'rgba(224,255,255,.85)', 2); ctx.restore();
  for (let i = 0; i < 9; i++) { const x = -96 + i * 24; metalRivet(ctx, x, 76 + 4 * Math.cos(i), 3.7); }
  ctx.strokeStyle = 'rgba(255,252,205,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-108, 38); ctx.quadraticCurveTo(0, 57, 106, 38); ctx.stroke();
  sparkle(ctx, -78, -68, 4, .8, '#fff7cc'); sparkle(ctx, 61, -99, 4, .9, '#fff7cc');
  ctx.restore();
}

// 5 — Reverse hourglass: thick glass, brass frame and rising luminous sand.
function drawHourglass(ctx, t) {
  ctx.save(); ctx.rotate(-.035 + .015 * wave(t, .7));
  // brass top and bottom rails
  for (const y of [-125, 125]) {
    rr(ctx, -87, y - 12, 174, 24, 10); fillPath(ctx, lin(ctx, -87, y - 12, -87, y + 12, [[0, '#fff1a7'], [.22, '#c58a31'], [.5, '#f6d875'], [.76, '#82501d'], [1, '#eec45d']]));
    rr(ctx, -78, y - 7, 156, 5, 2); fillPath(ctx, 'rgba(255,255,224,.65)');
    metalRivet(ctx, -70, y, 4); metalRivet(ctx, 70, y, 4);
  }
  // columns
  for (const x of [-70, 70]) {
    rr(ctx, x - 5, -119, 10, 238, 5); fillPath(ctx, lin(ctx, x - 5, 0, x + 5, 0, [[0, '#5d3616'], [.25, '#ffe9a0'], [.5, '#b77b2e'], [.76, '#fff1ae'], [1, '#59330f']]));
  }
  // glass outline
  ctx.beginPath(); ctx.moveTo(-65, -107); ctx.bezierCurveTo(-65, -47, -10, -19, -10, 0); ctx.bezierCurveTo(-10, 23, -65, 53, -65, 108);
  ctx.lineTo(65, 108); ctx.bezierCurveTo(65, 53, 10, 23, 10, 0); ctx.bezierCurveTo(10, -19, 65, -47, 65, -107); ctx.closePath();
  fillPath(ctx, lin(ctx, -65, -110, 65, 108, [[0, 'rgba(216,248,255,.22)'], [.2, 'rgba(143,206,255,.08)'], [.5, 'rgba(255,255,255,.16)'], [.8, 'rgba(119,159,255,.1)'], [1, 'rgba(226,250,255,.25)']]));
  strokePath(ctx, 'rgba(219,250,255,.9)', 3); strokePath(ctx, 'rgba(105,160,219,.6)', 1);
  // lower bulb fill and upward sand stream
  ctx.save(); ctx.beginPath(); ctx.moveTo(-57, 86); ctx.bezierCurveTo(-54, 53, -18, 23, 0, 12); ctx.bezierCurveTo(18, 23, 54, 53, 57, 86); ctx.quadraticCurveTo(0, 112, -57, 86); ctx.clip();
  const sand = lin(ctx, 0, 22, 0, 110, [[0, '#b9f4ff'], [.28, '#61d8ff'], [.7, '#6b73ef'], [1, '#372c9d']]);
  ctx.fillStyle = sand; ctx.fillRect(-65, 24, 130, 100);
  for (let i = 0; i < 17; i++) { const x = -49 + i * 6; const y = 91 + 6 * Math.sin(i * 1.3 + t * .7); ellipse(ctx, x, y, 3 + (i % 3), 2 + (i % 2)); fillPath(ctx, 'rgba(215,251,255,.6)'); }
  ctx.restore();
  // upper bulb tiny remaining sand with an inverted stream
  ctx.save(); ctx.beginPath(); ctx.moveTo(-57, -86); ctx.bezierCurveTo(-54, -53, -18, -23, 0, -12); ctx.bezierCurveTo(18, -23, 54, -53, 57, -86); ctx.quadraticCurveTo(0, -112, -57, -86); ctx.clip();
  fillPath(ctx, lin(ctx, 0, -110, 0, -20, [[0, '#4b3ab3'], [.48, '#6cafff'], [1, '#b8f8ff']])); ctx.fillRect(-65, -120, 130, 34);
  ctx.restore();
  // beam rising through neck
  ctx.save(); ctx.globalAlpha = .7; ctx.strokeStyle = '#b9f8ff'; ctx.lineWidth = 5; ctx.shadowColor = '#54cbff'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.moveTo(0, 21); ctx.bezierCurveTo(4, -5, -4, -18, 0, -36); ctx.stroke(); ctx.restore();
  // glass highlights
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-51, -88); ctx.quadraticCurveTo(-45, -43, -12, -12); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(52, 44); ctx.quadraticCurveTo(39, 69, 37, 87); ctx.stroke();
  for (let i = 0; i < 6; i++) { const yy = 75 - ((t * 30 + i * 22) % 125); sparkle(ctx, Math.sin(i * 2.1) * 22, yy, 2.1, .7, '#c8faff'); }
  ctx.restore();
}

// 6 — Forbidden road cone: glossy orange polymer, reflective bands, warning beacon.
function drawCone(ctx, t) {
  ctx.save(); ctx.rotate(.025 * wave(t, .8));
  // base block
  ctx.save(); shadow(ctx, 'rgba(0,0,0,.45)', 22, 0, 13); rr(ctx, -123, 83, 246, 40, 12);
  fillPath(ctx, lin(ctx, -123, 83, -123, 123, [[0, '#343943'], [.2, '#171c26'], [.55, '#535965'], [.78, '#171b23'], [1, '#080b11']])); clearShadow(ctx); ctx.restore();
  rr(ctx, -105, 87, 210, 26, 8); strokePath(ctx, 'rgba(255,255,255,.24)', 1.5);
  // cone body side extrusion
  poly(ctx, [[-91, 87], [-24, -127], [22, -127], [92, 87]]); fillPath(ctx, lin(ctx, -90, 0, 90, 0, [[0, '#8b310b'], [.25, '#ff8b22'], [.49, '#ffd07a'], [.62, '#f36b0d'], [1, '#6e2309']]));
  // cone highlights and reflective stripes clipped to body
  ctx.save(); poly(ctx, [[-91, 87], [-24, -127], [22, -127], [92, 87]]); ctx.clip();
  for (let i = 0; i < 2; i++) {
    const yy = -12 + i * 68;
    ctx.save(); ctx.translate(0, yy); ctx.rotate(-.02);
    poly(ctx, [[-100, -15], [100, -15], [100, 9], [-100, 9]]);
    fillPath(ctx, lin(ctx, -90, -15, 90, 10, [[0, '#9da9b5'], [.2, '#ffffff'], [.43, '#d9f3ff'], [.62, '#8799a7'], [.83, '#f8ffff'], [1, '#8797a2']]));
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  }
  // molded vertical ribs
  for (let i = -2; i <= 2; i++) { ctx.strokeStyle = i === -1 ? 'rgba(255,235,189,.4)' : 'rgba(104,37,8,.2)'; ctx.lineWidth = i === 0 ? 4 : 2;
    ctx.beginPath(); ctx.moveTo(i * 12, -119); ctx.lineTo(i * 35, 80); ctx.stroke(); }
  ctx.restore();
  // top warning lamp
  ellipse(ctx, 0, -128, 23, 10); fillPath(ctx, rad(ctx, -5, -135, 1, 0, -128, 25, [[0, '#fffbd2'], [.25, '#ffdf76'], [.55, '#e23b21'], [1, '#64140e']]));
  ctx.save(); ctx.globalAlpha = .45 + .45 * Math.max(0, Math.sin(t * 4)); ctx.shadowColor = '#ff4b22'; ctx.shadowBlur = 28;
  ellipse(ctx, 0, -135, 11, 5); fillPath(ctx, '#fff0ab'); ctx.restore();
  // stencil plate
  rr(ctx, -32, 34, 64, 22, 5); fillPath(ctx, lin(ctx, -32, 34, -32, 56, [[0, '#292f3b'], [1, '#090d14']]));
  ctx.fillStyle = '#ffe0a0'; ctx.font = '900 10px Arial'; ctx.textAlign = 'center'; ctx.fillText('NO ACCESS', 0, 48);
  glossySweep(ctx, -92, -125, 184, 214, t, 18);
  sparkle(ctx, 75, -54, 3, .8, '#fff3cc');
  ctx.restore();
}

// 7 — Shattered mirror: ornate frame, deep liquid reflection, hovering shards.
function drawMirror(ctx, t) {
  ctx.save(); ctx.rotate(.025 * wave(t, .9));
  // ornate outer silhouette
  ctx.beginPath(); ctx.moveTo(0, -151); ctx.bezierCurveTo(20, -134, 43, -143, 50, -119); ctx.bezierCurveTo(111, -112, 139, -57, 127, 0);
  ctx.bezierCurveTo(141, 65, 104, 119, 48, 127); ctx.bezierCurveTo(32, 149, -31, 149, -48, 127);
  ctx.bezierCurveTo(-105, 116, -140, 62, -127, 0); ctx.bezierCurveTo(-141, -61, -104, -113, -50, -120); ctx.bezierCurveTo(-40, -144, -18, -133, 0, -151); ctx.closePath();
  ctx.save(); shadow(ctx, 'rgba(0,0,0,.48)', 24, 0, 14); fillPath(ctx, lin(ctx, -130, -120, 130, 130, [[0, '#fff5cb'], [.15, '#8d9cb8'], [.34, '#f1f0e2'], [.54, '#4b5069'], [.78, '#c6a9dc'], [1, '#393146']])); clearShadow(ctx); ctx.restore();
  strokePath(ctx, 'rgba(255,255,255,.78)', 3);
  // inner bevel ring
  ctx.beginPath(); ctx.ellipse(0, 0, 105, 124, 0, 0, TAU); fillPath(ctx, lin(ctx, -105, -124, 105, 124, [[0, '#3f4560'], [.28, '#f6e5bb'], [.51, '#7886a7'], [.75, '#332c51'], [1, '#c6b7d8']]));
  ctx.beginPath(); ctx.ellipse(0, 0, 92, 111, 0, 0, TAU); fillPath(ctx, rad(ctx, -30, -60, 2, 0, 0, 142, [[0, '#1e4c78'], [.35, '#392b79'], [.7, '#a22c83'], [1, '#090f26']]));
  // liquid mirror sheen and ripples
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 88, 107, 0, 0, TAU); ctx.clip();
  const shift = 22 * wave(t, .5);
  const sheen = lin(ctx, -90, -100, 100, 105, [[0, 'rgba(88,230,255,.68)'], [.22, 'rgba(67,94,198,.1)'], [.5, 'rgba(241,100,255,.32)'], [.78, 'rgba(39,238,214,.15)'], [1, 'rgba(11,18,53,.85)']]);
  ctx.fillStyle = sheen; ctx.fillRect(-100, -120, 200, 240);
  ctx.strokeStyle = 'rgba(194,242,255,.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { const yy = -70 + i * 27 + 4 * wave(t, .7, i); ctx.beginPath(); ctx.ellipse(shift * .3, yy, 38 + i * 5, 8 + i, .15 * Math.sin(t + i), 0, Math.PI * 1.65); ctx.stroke(); }
  ctx.restore();
  // crack paths
  ctx.strokeStyle = 'rgba(235,249,255,.9)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(27, -2); ctx.lineTo(10, 24); ctx.lineTo(50, 55); ctx.moveTo(27, -2); ctx.lineTo(52, -44); ctx.lineTo(78, -57); ctx.moveTo(10, 24); ctx.lineTo(-32, 51); ctx.lineTo(-49, 85); ctx.stroke();
  ctx.strokeStyle = 'rgba(35,42,90,.8)'; ctx.lineWidth = 1; ctx.stroke();
  // little floating glass shards
  for (let i = 0; i < 3; i++) {
    const a = t * .45 + i * TAU / 3;
    const x = Math.cos(a) * (138 + i * 5), y = Math.sin(a) * (115 + i * 5);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + .7);
    poly(ctx, [[0, -14], [8, 0], [1, 16], [-7, 2]]);
    fillPath(ctx, lin(ctx, -7, -14, 8, 16, [[0, 'rgba(255,255,255,.95)'], [.35, 'rgba(127,225,255,.72)'], [.7, 'rgba(150,90,255,.45)'], [1, 'rgba(255,255,255,.9)']]));
    strokePath(ctx, 'rgba(255,255,255,.8)', 1); ctx.restore();
  }
  sparkle(ctx, -71, -77, 4, .8, '#d7faff'); sparkle(ctx, 78, 80, 3, .6, '#ffe2ff');
  ctx.restore();
}

// 8 — Flip phone: clamshell hinge, lacquered shell, lit screen and tiny keys.
function drawPhone(ctx, t) {
  ctx.save();
  const open = .78 + .06 * wave(t, .75); // subtle living hinge angle
  ctx.rotate(-.1 + .018 * wave(t, .8));
  // lower body
  ctx.save(); shadow(ctx, 'rgba(0,0,0,.45)', 22, 0, 14);
  rr(ctx, -78, 4, 156, 153, 22); fillPath(ctx, lin(ctx, -78, 4, 78, 141, [[0, '#dfe9f8'], [.13, '#7e92b7'], [.32, '#252f50'], [.63, '#10172d'], [.87, '#4b5a7c'], [1, '#080d1b']])); clearShadow(ctx); ctx.restore();
  rr(ctx, -72, 10, 144, 141, 18); strokePath(ctx, 'rgba(255,255,255,.55)', 1.5);
  // screen glass
  rr(ctx, -55, 20, 110, 64, 9); fillPath(ctx, lin(ctx, -55, 20, 55, 84, [[0, '#192d55'], [.45, '#142146'], [.7, '#090f2b'], [1, '#030817']]));
  rr(ctx, -51, 24, 102, 56, 6); fillPath(ctx, lin(ctx, -51, 24, 51, 80, [[0, '#4eeaff'], [.17, '#2479cf'], [.45, '#3e2f9e'], [.74, '#b33ab7'], [1, '#27194f']]));
  ctx.save(); rr(ctx, -51, 24, 102, 56, 6); ctx.clip();
  for (let i = 0; i < 6; i++) { const yy = 24 + i * 11 + 3 * wave(t, .9, i); ctx.strokeStyle = `rgba(255,255,255,${.1 + i * .015})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-55, yy); ctx.lineTo(55, yy - 8); ctx.stroke(); }
  ctx.fillStyle = '#f5fbff'; ctx.font = 'bold 8px Arial'; ctx.textAlign = 'center'; ctx.fillText('NEX  //  2007', 0, 57);
  ctx.restore();
  // speaker, camera
  rr(ctx, -20, 14, 40, 3, 2); fillPath(ctx, '#101526'); ellipse(ctx, 34, 15, 3, 3); fillPath(ctx, '#55d7f5');
  // navigation pad and keys
  ellipse(ctx, 0, 103, 23, 17); fillPath(ctx, rad(ctx, -7, 96, 1, 0, 103, 25, [[0, '#fff'], [.25, '#94a6ca'], [.6, '#354563'], [1, '#0a1020']]));
  ellipse(ctx, 0, 103, 9, 7); fillPath(ctx, '#162442');
  for (const x of [-42, 42]) { rr(ctx, x - 10, 91, 20, 9, 4); fillPath(ctx, lin(ctx, x - 10, 91, x - 10, 100, [[0, '#e2e8f4'], [.5, '#657897'], [1, '#1e2944']])); }
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
    const x = -28 + col * 28, y = 122 + row * 10;
    rr(ctx, x - 10, y - 5, 20, 10, 4); fillPath(ctx, lin(ctx, x, y - 5, x, y + 5, [[0, '#a9b9d5'], [.45, '#3d4d70'], [1, '#111a30']]));
    ctx.fillStyle = 'rgba(255,255,255,.86)'; ctx.font = 'bold 6px Arial'; ctx.textAlign = 'center'; ctx.fillText(String(row * 3 + col + 1), x, y + 2);
  }
  // hinge and upper clamshell floating above, angled open
  ctx.save(); ctx.translate(0, 4); ctx.rotate(-open);
  rr(ctx, -76, -142, 152, 143, 20); fillPath(ctx, lin(ctx, -76, -142, 76, 0, [[0, '#f7faff'], [.18, '#8da2c7'], [.42, '#2f3c60'], [.72, '#121a31'], [1, '#080d1a']]));
  rr(ctx, -69, -135, 138, 129, 16); strokePath(ctx, 'rgba(255,255,255,.55)', 1.5);
  rr(ctx, -53, -120, 106, 94, 10); fillPath(ctx, lin(ctx, -53, -120, 53, -26, [[0, '#f4faff'], [.12, '#6eddf1'], [.42, '#7e64d8'], [.75, '#202c64'], [1, '#060c20']]));
  ctx.save(); rr(ctx, -53, -120, 106, 94, 10); ctx.clip();
  // pixel-art inspired startup screen, but painted procedurally
  for (let i = 0; i < 12; i++) { const yy = -115 + i * 8; ctx.strokeStyle = `rgba(255,255,255,${.06 + .04 * Math.sin(t + i)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-52, yy); ctx.lineTo(52, yy); ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.font = '900 13px Arial'; ctx.textAlign = 'center'; ctx.fillText('NEX', 0, -73);
  ctx.font = '7px Arial'; ctx.fillText('CONNECTING...', 0, -56);
  ctx.restore();
  // small external camera lens and logo
  ellipse(ctx, 0, -129, 5, 5); fillPath(ctx, rad(ctx, -2, -131, 1, 0, -129, 6, [[0, '#ddfbff'], [.35, '#4d94c5'], [1, '#0b1325']]));
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-58, -9); ctx.quadraticCurveTo(0, -2, 58, -9); ctx.stroke();
  ctx.restore();
  // polished edge sweep
  ctx.save(); ctx.globalAlpha = .55; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-63, 23); ctx.quadraticCurveTo(-70, 68, -58, 84); ctx.stroke(); ctx.restore();
  sparkle(ctx, 89, -77, 3, .7, '#c9f8ff');
  ctx.restore();
}


// 9 — Cigar: premium rolled tobacco, embossed band, living ember with clear puff cycles and rising smoke (Telegram-style visibility).
function drawCigar(ctx, t) {
  ctx.save();
  // Stronger, readable scale so the cigar is not tiny in shop/chat previews.
  ctx.scale(1.18, 1.18);
  // One full puff every ~2.4s: inhale glow then long exhale of smoke.
  const cycle = (t % 2.4) / 2.4;
  const puff = cycle < 0.22
    ? ease(cycle / 0.22)
    : cycle < 0.55
      ? 1 - ease((cycle - 0.22) / 0.33) * 0.35
      : 0.65 + 0.35 * Math.sin((cycle - 0.55) * Math.PI);
  const burn = 0.55 + 0.45 * wave(t, 1.15, 0.2);
  const sway = wave(t, 0.38, 0.6);
  ctx.rotate(-0.12 + 0.01 * wave(t, 0.5));

  // Volumetric smoke ribbons — denser and higher so the animation reads at small sizes.
  for (let i = 0; i < 6; i++) {
    const phase = t * (0.48 + i * 0.04) + i * 1.35;
    const rise = (t * 0.22 + i * 0.17) % 1;
    const dx1 = Math.sin(phase) * (14 + i * 3);
    const dx2 = Math.sin(phase * 0.75 + 1.2) * (32 + i * 4);
    const dx3 = Math.sin(phase * 0.55 + 2.4) * (46 + i * 5);
    const alpha = (0.16 + 0.09 * puff) * (1 - i * 0.09) * (0.55 + 0.45 * (1 - rise));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(220,232,245,.35)';
    ctx.shadowBlur = 14 + i * 3;
    const smoke = ctx.createLinearGradient(0, 10, 0, -210 - i * 10);
    smoke.addColorStop(0, 'rgba(255,255,255,.85)');
    smoke.addColorStop(0.18, 'rgba(230,238,248,.55)');
    smoke.addColorStop(0.55, 'rgba(190,205,225,.22)');
    smoke.addColorStop(1, 'rgba(180,198,220,0)');
    ctx.strokeStyle = smoke;
    ctx.lineWidth = 11 - i * 1.2;
    ctx.beginPath();
    const baseX = 118 + i * 1.2;
    ctx.moveTo(baseX, 12);
    ctx.bezierCurveTo(baseX + 18 + dx1, -20 - rise * 10, baseX - 28 + dx2, -60 - rise * 20, baseX + 8 + dx2, -100 - rise * 30);
    ctx.bezierCurveTo(baseX + 30 + dx3, -140 - rise * 25, baseX - 22 + dx3, -165 - rise * 20, baseX + 6 + dx3, -205 - i * 6 - rise * 15);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = alpha * 0.7;
    ctx.strokeStyle = 'rgba(255,255,255,.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Soft smoke clouds that expand on each puff.
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.2 + i / 5) % 1;
    const x = 122 + Math.sin(t * 0.65 + i * 1.7) * (10 + p * 28);
    const y = 2 - p * 110;
    const radius = 6 + p * 22 + 4 * puff;
    ctx.save();
    ctx.globalAlpha = (1 - p) * (0.1 + 0.08 * puff);
    ellipse(ctx, x, y, radius * 1.55, radius);
    fillPath(ctx, rad(ctx, x - radius * 0.2, y - radius * 0.25, 1, x, y, radius * 1.7,
      [[0, 'rgba(255,255,255,.5)'], [0.45, 'rgba(210,222,238,.2)'], [1, 'rgba(190,205,222,0)']]));
    ctx.restore();
  }

  // Body
  ctx.save();
  ctx.translate(0, 14 + 1.6 * wave(t, 0.85));
  ctx.rotate(0.008 * sway);

  // Wide ambient glow from the lit end — very visible on dark backgrounds.
  ellipse(ctx, 118, -2, 42 + 8 * burn, 36 + 6 * burn);
  fillPath(ctx, rad(ctx, 118, -2, 1, 118, -2, 48 + 10 * burn,
    [[0, `rgba(255,120,40,${0.28 + 0.18 * burn})`], [0.4, `rgba(255,70,20,${0.14 + 0.1 * burn})`], [1, 'rgba(180,40,10,0)']]));

  // Thick lacquered wrapper
  ctx.beginPath();
  ctx.moveTo(-130, -20);
  ctx.quadraticCurveTo(-120, -30, -100, -28);
  ctx.lineTo(100, -24);
  ctx.quadraticCurveTo(122, -22, 132, -6);
  ctx.quadraticCurveTo(138, 6, 124, 16);
  ctx.quadraticCurveTo(114, 26, 96, 22);
  ctx.lineTo(-104, 28);
  ctx.quadraticCurveTo(-124, 26, -132, 10);
  ctx.quadraticCurveTo(-138, -6, -130, -20);
  ctx.closePath();
  shadow(ctx, 'rgba(0,0,0,.5)', 26, 0, 14);
  fillPath(ctx, lin(ctx, -10, -32, 10, 28, [
    [0, '#f4c48a'], [0.1, '#b06838'], [0.28, '#7a3c22'], [0.5, '#442018'],
    [0.72, '#6e3820'], [0.9, '#a85c30'], [1, '#3a1e18']
  ]));
  clearShadow(ctx);
  strokePath(ctx, '#2a1612', 4.5);

  // Leaf veins / seams
  ctx.beginPath(); ctx.moveTo(-100, -20); ctx.bezierCurveTo(-30, -28, 40, -18, 100, -18); strokePath(ctx, 'rgba(255,220,170,.5)', 4.5);
  ctx.beginPath(); ctx.moveTo(-110, 10); ctx.bezierCurveTo(-30, 22, 35, 10, 100, 12); strokePath(ctx, 'rgba(25,10,8,.45)', 3.5);
  for (let i = 0; i < 32; i++) {
    const x = -96 + i * 6.4;
    const y = -6 + Math.sin(i * 1.7) * 8;
    ellipse(ctx, x, y, 1.4, 2.1);
    fillPath(ctx, i % 3 === 0 ? 'rgba(250,200,140,.28)' : 'rgba(25,10,8,.18)');
  }

  // Burgundy band with gold rims (larger)
  ctx.beginPath();
  ctx.moveTo(-28, -26); ctx.lineTo(24, -24); ctx.lineTo(26, 20); ctx.lineTo(-30, 22); ctx.closePath();
  fillPath(ctx, lin(ctx, -30, -24, 26, 20, [[0, '#f6d690'], [0.16, '#8c4e24'], [0.32, '#5a2230'], [0.7, '#962e38'], [0.88, '#4a2028'], [1, '#e6b870']]));
  strokePath(ctx, '#f5d490', 1.8);
  ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(-20, 18); ctx.moveTo(18, -22); ctx.lineTo(20, 17); strokePath(ctx, 'rgba(255,230,170,.8)', 1.6);
  ellipse(ctx, -2, 0, 15, 15); fillPath(ctx, rad(ctx, -6, -6, 1, -2, 0, 17, [[0, '#fff2c0'], [0.3, '#d8a850'], [0.65, '#7e3c24'], [1, '#301818']]));
  ellipse(ctx, -2, 0, 9.5, 9.5); strokePath(ctx, '#fce8a8', 1.4);
  ctx.fillStyle = '#fff2cc'; ctx.font = '900 12px Georgia,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('N', -2, 1); ctx.textBaseline = 'alphabetic';

  // Cut end + living ember (pulse is obvious)
  ellipse(ctx, 122, -2, 15, 20);
  fillPath(ctx, rad(ctx, 116, -8, 1, 122, -2, 22, [[0, '#fff2d8'], [0.25, '#a8a6a0'], [0.6, '#585860'], [1, '#282428']]));
  ctx.beginPath(); ctx.ellipse(126, -2, 10, 14, 0.12, 0, TAU); fillPath(ctx, lin(ctx, 116, -16, 134, 10, [[0, '#3a2220'], [0.28, '#ff7a30'], [0.55, '#c03018'], [1, '#321818']]));
  ellipse(ctx, 128, -3, 6.5 + 1.5 * burn, 10 + 2 * burn);
  fillPath(ctx, rad(ctx, 126, -8, 1, 128, -3, 12 + 3 * burn, [
    [0, `rgba(255,250,200,${0.85 + 0.15 * burn})`],
    [0.25, `rgba(255,160,50,${0.9 + 0.1 * burn})`],
    [0.65, '#e03818'],
    [1, '#581818']
  ]));
  // Ember core flash on puff
  ellipse(ctx, 129, -3, 3 + 2 * puff, 5 + 3 * puff);
  fillPath(ctx, `rgba(255,240,180,${0.55 + 0.4 * puff})`);

  // Cracks on ash collar
  ctx.beginPath(); ctx.moveTo(114, -16); ctx.lineTo(119, -10); ctx.moveTo(116, 6); ctx.lineTo(122, 2); ctx.moveTo(126, -18); ctx.lineTo(129, -12); strokePath(ctx, 'rgba(255,240,220,.8)', 1.4);

  // Rising sparks / ash flecks
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.5 + i / 5) % 1;
    const x = 136 + Math.sin(t * 1.1 + i * 2.2) * (10 + p * 12);
    const y = -6 - p * 55;
    const s = 1.4 + (1 - p) * 1.2;
    ellipse(ctx, x, y, s, s);
    fillPath(ctx, `rgba(255,${140 + i * 15},${40 + i * 10},${(1 - p) * (0.45 + 0.35 * burn)})`);
  }

  // Gold foot cap
  ellipse(ctx, -126, 0, 6.5, 15); fillPath(ctx, lin(ctx, -132, -16, -118, 14, [[0, '#e8b870'], [0.45, '#7a4420'], [1, '#2c1a16']]));
  ctx.beginPath(); ctx.moveTo(-104, -24); ctx.quadraticCurveTo(-20, -30, 75, -22); strokePath(ctx, 'rgba(255,230,190,.55)', 3.2);
  sparkle(ctx, -75, -52, 3.6, 0.6, '#ffe6bc');
  sparkle(ctx, 40, -48, 2.8, 0.45, '#ffd090');
  ctx.restore();
  ctx.restore();
}

// 10 — Nexx figurine: gift box opens, chibi jumps out with sparkles (loop).
function drawNexxFigurine(ctx, t) {
  ctx.save();
  const cycle = (t % 3.6) / 3.6;
  // 0..0.25 closed box shake, 0.25..0.45 lid flies, 0.45..1 character up + settle
  const shake = cycle < 0.22 ? Math.sin(cycle * 80) * (4 + cycle * 18) : 0;
  const lidOpen = cycle < 0.25 ? 0 : clamp((cycle - 0.25) / 0.18, 0, 1);
  const charT = cycle < 0.42 ? 0 : clamp((cycle - 0.42) / 0.35, 0, 1);
  const charY = mix(55, -28, ease(charT)) - (charT > 0.85 ? Math.sin((charT - 0.85) / 0.15 * Math.PI) * 6 : 0);
  const charScale = mix(0.15, 1, ease(Math.min(1, charT * 1.35)));
  const spark = cycle > 0.4 ? (cycle - 0.4) / 0.6 : 0;

  // soft ground shadow
  ellipse(ctx, 0, 118, 90 + 10 * (1 - charT * 0.3), 18);
  fillPath(ctx, 'rgba(0,0,0,.22)');

  // BOX body
  ctx.save();
  ctx.translate(shake, 70);
  // bottom
  ctx.beginPath();
  ctx.moveTo(-78, 20); ctx.lineTo(78, 20); ctx.lineTo(68, 78); ctx.lineTo(-68, 78); ctx.closePath();
  fillPath(ctx, lin(ctx, -78, 20, 78, 78, [[0, '#c45a2a'], [0.45, '#e07a3a'], [1, '#9a3e1c']]));
  strokePath(ctx, '#5a2410', 3);
  // front panel ribbon
  ctx.beginPath();
  ctx.moveTo(-12, 20); ctx.lineTo(12, 20); ctx.lineTo(10, 78); ctx.lineTo(-10, 78); ctx.closePath();
  fillPath(ctx, '#f2d27a');
  // side face
  ctx.beginPath();
  ctx.moveTo(78, 20); ctx.lineTo(98, 8); ctx.lineTo(88, 62); ctx.lineTo(68, 78); ctx.closePath();
  fillPath(ctx, lin(ctx, 78, 8, 98, 70, [[0, '#a84822'], [1, '#6e2e14']]));
  strokePath(ctx, '#5a2410', 2.5);
  // top rim when closed-ish
  if (lidOpen < 0.95) {
    ctx.beginPath();
    ctx.moveTo(-80, 18); ctx.lineTo(80, 18); ctx.lineTo(98, 6); ctx.lineTo(-62, 6); ctx.closePath();
    fillPath(ctx, `rgba(180,70,30,${0.35 * (1 - lidOpen)})`);
  }
  ctx.restore();

  // LID flying open
  ctx.save();
  const lidAngle = -lidOpen * 1.35;
  const lidLift = -lidOpen * 95;
  ctx.translate(-10 + lidOpen * 40, 18 + lidLift);
  ctx.rotate(lidAngle);
  ctx.beginPath();
  ctx.moveTo(-88, 0); ctx.lineTo(72, 0); ctx.lineTo(92, -16); ctx.lineTo(-68, -16); ctx.closePath();
  fillPath(ctx, lin(ctx, -88, -16, 92, 0, [[0, '#e88848'], [0.5, '#f0a060'], [1, '#c45828']]));
  strokePath(ctx, '#5a2410', 3);
  // lid ribbon
  ctx.beginPath();
  ctx.moveTo(-14, -16); ctx.lineTo(14, -16); ctx.lineTo(12, 0); ctx.lineTo(-12, 0); ctx.closePath();
  fillPath(ctx, '#f2d27a');
  // bow
  if (lidOpen < 0.5) {
    ellipse(ctx, 0, -22, 22, 14); fillPath(ctx, '#f5d890');
    ellipse(ctx, -18, -28, 16, 12); fillPath(ctx, '#f0c870');
    ellipse(ctx, 18, -28, 16, 12); fillPath(ctx, '#f0c870');
  }
  ctx.restore();

  // CHARACTER jumping out
  if (charT > 0.02) {
    ctx.save();
    ctx.translate(0, charY);
    ctx.scale(charScale, charScale);

    // body sweater
    ctx.beginPath();
    ctx.moveTo(-48, 10);
    ctx.quadraticCurveTo(-55, 55, -40, 95);
    ctx.lineTo(40, 95);
    ctx.quadraticCurveTo(55, 55, 48, 10);
    ctx.quadraticCurveTo(0, 22, -48, 10);
    ctx.closePath();
    fillPath(ctx, lin(ctx, 0, 10, 0, 95, [[0, '#e8e4e0'], [0.5, '#c8c4c0'], [1, '#9a9692']]));
    strokePath(ctx, '#5a5550', 3);

    // head
    ellipse(ctx, 0, -28, 52, 56);
    fillPath(ctx, rad(ctx, -10, -40, 8, 0, -20, 60, [[0, '#fff5f0'], [0.55, '#f0d8d0'], [1, '#d4a898']]));
    strokePath(ctx, '#8a6a60', 2.5);

    // hair ash taupe
    ctx.beginPath();
    ctx.moveTo(-50, -20);
    ctx.bezierCurveTo(-60, -70, -20, -95, 5, -88);
    ctx.bezierCurveTo(40, -100, 62, -60, 52, -18);
    ctx.bezierCurveTo(30, -35, -30, -35, -50, -20);
    ctx.closePath();
    fillPath(ctx, lin(ctx, 0, -95, 0, -10, [[0, '#b5aaa3'], [0.5, '#8f847d'], [1, '#5c534e']]));
    strokePath(ctx, '#3d3632', 2);

    // bangs
    ctx.beginPath();
    ctx.moveTo(-40, -35);
    ctx.quadraticCurveTo(-10, -55, 8, -30);
    ctx.quadraticCurveTo(20, -50, 42, -28);
    ctx.quadraticCurveTo(10, -15, -40, -35);
    fillPath(ctx, '#8f847d');

    // eyes
    ellipse(ctx, -16, -22, 11, 13); fillPath(ctx, '#2b2a2d');
    ellipse(ctx, 18, -24, 12, 14); fillPath(ctx, '#2b2a2d');
    ellipse(ctx, -13, -26, 3.5, 4); fillPath(ctx, '#fff');
    ellipse(ctx, 22, -28, 4, 4.5); fillPath(ctx, '#fff');

    // blush
    ellipse(ctx, -32, -8, 10, 6); fillPath(ctx, 'rgba(235,134,124,.45)');
    ellipse(ctx, 34, -10, 10, 6); fillPath(ctx, 'rgba(235,134,124,.45)');

    // smile
    ctx.beginPath();
    ctx.moveTo(-6, 2); ctx.quadraticCurveTo(4, 10, 14, 0);
    strokePath(ctx, 'rgba(156,94,86,.8)', 2.5);

    ctx.restore();
  }

  // sparkles on pop
  if (spark > 0) {
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 + t * 1.2;
      const r = 40 + spark * 90 + Math.sin(t * 3 + i) * 12;
      const x = Math.cos(a) * r;
      const y = -20 + Math.sin(a) * r * 0.7 - spark * 40;
      const al = (1 - spark) * 0.9;
      sparkle(ctx, x, y, 2 + (1 - spark) * 3, al, i % 2 ? '#ffe8a0' : '#fff');
    }
  }

  ctx.restore();
}

// 11 — Indie portrait: headband, dark hair, cigarette ember + smoke (animated).
function drawIndiePortrait(ctx, t) {
  ctx.save();
  const breath = Math.sin(t * 1.4) * 3;
  const ember = 0.55 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.55 + Math.sin(t * 0.5) * 1.5), 2);
  const sway = Math.sin(t * 0.7) * 0.04;

  ctx.translate(0, breath);
  ctx.rotate(sway);

  // hoodie shoulders
  ctx.beginPath();
  ctx.moveTo(-95, 70);
  ctx.quadraticCurveTo(-100, 20, -70, 5);
  ctx.quadraticCurveTo(0, 25, 70, 5);
  ctx.quadraticCurveTo(100, 20, 95, 70);
  ctx.quadraticCurveTo(0, 95, -95, 70);
  ctx.closePath();
  fillPath(ctx, lin(ctx, 0, 0, 0, 95, [[0, '#3a4240'], [0.5, '#232a28'], [1, '#121614']]));
  strokePath(ctx, '#09090b', 4);

  // neck
  ctx.beginPath();
  ctx.moveTo(-22, 8); ctx.lineTo(22, 8); ctx.lineTo(16, 48); ctx.lineTo(-16, 48); ctx.closePath();
  fillPath(ctx, lin(ctx, 0, 8, 0, 48, [[0, '#e8cfc6'], [1, '#c9a094']]));

  // head
  ellipse(ctx, 0, -35, 72, 78);
  fillPath(ctx, rad(ctx, -15, -50, 10, 0, -30, 85, [[0, '#f8ebe4'], [0.5, '#e8cfc4'], [1, '#c9a094']]));
  strokePath(ctx, '#09090b', 3.5);

  // back hair mass
  ctx.beginPath();
  ctx.moveTo(-75, -20);
  ctx.bezierCurveTo(-95, -90, -40, -130, 5, -125);
  ctx.bezierCurveTo(55, -135, 100, -90, 78, -15);
  ctx.bezierCurveTo(40, -50, -40, -50, -75, -20);
  ctx.closePath();
  fillPath(ctx, lin(ctx, 0, -130, 0, -10, [[0, '#2a3330'], [0.5, '#1c2220'], [1, '#0e1210']]));
  strokePath(ctx, '#09090b', 3);

  // side locks with wind
  const wind = Math.sin(t * 2.2) * 8;
  ctx.beginPath();
  ctx.moveTo(-70, -30);
  ctx.bezierCurveTo(-95 + wind, 10, -85 + wind, 60, -55, 75);
  ctx.bezierCurveTo(-50, 40, -55, 0, -65, -25);
  ctx.closePath();
  fillPath(ctx, '#1a201e');
  ctx.beginPath();
  ctx.moveTo(72, -25);
  ctx.bezierCurveTo(100 - wind * 0.7, 15, 90 - wind * 0.7, 65, 58, 78);
  ctx.bezierCurveTo(55, 40, 60, 0, 68, -20);
  ctx.closePath();
  fillPath(ctx, '#1a201e');

  // headband crimson
  ctx.beginPath();
  ctx.moveTo(-68, -55);
  ctx.bezierCurveTo(-20, -72, 30, -62, 70, -42);
  ctx.lineTo(66, -22);
  ctx.bezierCurveTo(25, -40, -25, -48, -66, -32);
  ctx.closePath();
  fillPath(ctx, lin(ctx, -68, -55, 70, -22, [[0, '#521016'], [0.35, '#8f222c'], [0.7, '#731820'], [1, '#521016']]));
  strokePath(ctx, '#09090b', 2.5);
  // white stripe
  ctx.beginPath();
  ctx.moveTo(-66, -42);
  ctx.bezierCurveTo(-20, -56, 30, -48, 68, -30);
  strokePath(ctx, '#d9d8d2', 5);

  // bangs
  ctx.beginPath();
  ctx.moveTo(-50, -40);
  ctx.quadraticCurveTo(-15, -70, 10, -35);
  ctx.quadraticCurveTo(25, -65, 55, -32);
  ctx.quadraticCurveTo(20, -20, -50, -40);
  fillPath(ctx, '#1c2220');

  // eyes
  const blink = (() => {
    const c = (t * 0.35) % 5;
    if (c > 4.6) return Math.sin((c - 4.6) / 0.4 * Math.PI);
    return 0;
  })();
  const eyeH = 16 * (1 - blink * 0.92);
  ellipse(ctx, -24, -18, 15, eyeH); fillPath(ctx, '#e8e6e9');
  ellipse(ctx, 28, -20, 16, eyeH * 1.05); fillPath(ctx, '#e8e6e9');
  if (blink < 0.85) {
    ellipse(ctx, -22, -16, 9, eyeH * 0.75); fillPath(ctx, '#2b2a2d');
    ellipse(ctx, 30, -18, 10, eyeH * 0.78); fillPath(ctx, '#2b2a2d');
    ellipse(ctx, -18, -20, 3.2, 3.5); fillPath(ctx, '#fff');
    ellipse(ctx, 34, -22, 3.5, 3.8); fillPath(ctx, '#fff');
  }
  // lash lines
  ctx.beginPath();
  ctx.moveTo(-38, -22); ctx.quadraticCurveTo(-24, -34, -8, -22);
  strokePath(ctx, '#242024', 4);
  ctx.beginPath();
  ctx.moveTo(12, -24); ctx.quadraticCurveTo(28, -36, 44, -22);
  strokePath(ctx, '#242024', 4);

  // nose + mouth
  ellipse(ctx, 4, 8, 6, 5); fillPath(ctx, 'rgba(186,122,110,.35)');
  ctx.beginPath();
  ctx.moveTo(0, 28); ctx.quadraticCurveTo(10, 34, 20, 28);
  strokePath(ctx, 'rgba(156,94,86,.75)', 2.5);

  // cigarette
  ctx.save();
  ctx.translate(42, 22);
  ctx.rotate(-0.55 + Math.sin(t * 1.2) * 0.03);
  // stick
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(78, -6);
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#e8e0d4';
  ctx.lineCap = 'round';
  ctx.stroke();
  // filter
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(16, -1.2);
  ctx.strokeStyle = '#d4a060';
  ctx.lineWidth = 7;
  ctx.stroke();
  // ember
  ellipse(ctx, 78, -6, 5 + ember * 2, 5 + ember * 2);
  fillPath(ctx, rad(ctx, 76, -8, 1, 78, -6, 10, [
    [0, `rgba(255,240,180,${0.7 + 0.3 * ember})`],
    [0.4, `rgba(255,100,40,${0.8})`],
    [1, 'rgba(180,30,10,0)']
  ]));
  // glow
  ellipse(ctx, 78, -6, 18 + ember * 8, 18 + ember * 8);
  fillPath(ctx, `rgba(255,90,30,${0.12 + 0.15 * ember})`);
  ctx.restore();

  // smoke plume
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.22 + i * 0.18) % 1;
    const x = 95 + Math.sin(t * 0.9 + i * 1.3) * (12 + p * 30) + i * 4;
    const y = 10 - p * 130;
    const r = 8 + p * 28;
    ctx.save();
    ctx.globalAlpha = (1 - p) * 0.28;
    ellipse(ctx, x, y, r * 1.3, r);
    fillPath(ctx, rad(ctx, x, y - r * 0.2, 2, x, y, r * 1.4, [
      [0, 'rgba(200,205,210,.7)'], [0.5, 'rgba(160,165,175,.3)'], [1, 'rgba(140,145,155,0)']
    ]));
    ctx.restore();
  }

  // crown spikes
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    const len = 35 + (i % 2) * 12 + Math.sin(t * 2 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 20, -90 + Math.sin(a) * 8);
    ctx.lineTo(Math.cos(a - 0.15) * len, -95 - len * 0.6);
    ctx.lineTo(Math.cos(a + 0.15) * 18, -88);
    ctx.closePath();
    fillPath(ctx, i % 2 ? '#1c2220' : '#2a3330');
    strokePath(ctx, '#09090b', 1.5);
  }

  ctx.restore();
}

const DRAW = {
  heart: drawHeart,
  bear: drawBear,
  golden_ruler: drawRuler,
  clown_hat: drawClownHat, // legacy renderer: hidden from the shop
  cigar: drawCigar,
  cursed_vhs: drawVHS,
  broken_crown: drawCrown,
  reverse_hourglass: drawHourglass,
  forbidden_cone: drawCone,
  shattered_mirror: drawMirror,
  flip_phone: drawPhone,
  nexx_figurine: drawNexxFigurine,
  indie_portrait: drawIndiePortrait,
};

const RARITY = {
  rare: { aura: 'rgba(68,177,255,.17)', sparkle: '#c9efff' },
  epic: { aura: 'rgba(165,83,255,.22)', sparkle: '#ead4ff' },
  legendary: { aura: 'rgba(255,190,73,.21)', sparkle: '#fff0bc' },
};

/**
 * Mount an animated, transparent Canvas gift.
 * @param {HTMLCanvasElement} canvas
 * @param {string} giftId one of NEX_GIFTS[].id
 * @param {{pixelRatio?:number, reducedMotion?:boolean, onError?:(error:Error)=>void}} options
 * @returns {() => void} cleanup function
 */
function mountNexGift(canvas, giftId, options = {}) {
  if (!(canvas instanceof HTMLCanvasElement)) throw new TypeError('mountNexGift expects an HTMLCanvasElement');
  const drawObject = DRAW[giftId];
  if (!drawObject) throw new RangeError(`Unknown Nex gift: ${giftId}`);
  const rarity = RARITY[NEX_GIFTS.find(g => g.id === giftId)?.rarity || 'rare'];
  const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
  if (!ctx) throw new Error('Canvas 2D context is unavailable');

  let raf = 0, stopped = false, start = 0, width = 0, height = 0;
  const maxRatio = options.pixelRatio || 2.5;
  const reduce = options.reducedMotion ?? (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const originalStyle = { display: canvas.style.display, width: canvas.style.width, height: canvas.style.height };
  canvas.style.display = canvas.style.display || 'block';
  canvas.style.width = canvas.style.width || '100%';
  canvas.style.height = canvas.style.height || '100%';

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width || 256);
    const cssH = Math.max(1, rect.height || cssW);
    const ratio = Math.min(maxRatio, Math.max(1, window.devicePixelRatio || 1));
    const pw = Math.round(cssW * ratio), ph = Math.round(cssH * ratio);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    width = cssW; height = cssH;
  }

  function frame(now) {
    if (stopped) return;
    if (!start) start = now;
    const t = reduce ? 1.1 : (now - start) / 1000;
    const dpr = canvas.width / Math.max(1, width);
    const scale = Math.min(width, height) / W;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    // soft ambient illumination behind the object
    drawAura(ctx, t, rarity.aura);
    drawFloor(ctx, rarity.aura);
    // slight hovering and breathing; object stays optically centered
    ctx.save();
    ctx.translate(0, 1.7 * wave(t, .9));
    drawObject(ctx, t);
    ctx.restore();
    drawSparkles(ctx, t, giftId === 'broken_crown' || giftId === 'cursed_vhs' ? 9 : 6, rarity.sparkle);
    ctx.restore();
    if (!reduce) raf = requestAnimationFrame(frame);
  }

  resize();
  let observer;
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(() => { resize(); if (reduce) frame(performance.now()); });
    observer.observe(canvas);
  } else {
    window.addEventListener('resize', () => { resize(); if (reduce) frame(performance.now()); }, { passive: true });
  }
  frame(performance.now());

  return function unmountNexGift() {
    stopped = true;
    if (raf) cancelAnimationFrame(raf);
    if (observer) observer.disconnect();
    else window.removeEventListener('resize', resize);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.display = originalStyle.display;
    canvas.style.width = originalStyle.width;
    canvas.style.height = originalStyle.height;
  };
}

/** Mount a whole list of gift canvases using data-gift attributes. */
function mountNexGiftGallery(root = document) {
  const cleanups = [];
  for (const canvas of root.querySelectorAll('canvas[data-nex-gift]')) {
    try { cleanups.push(mountNexGift(canvas, canvas.dataset.nexGift)); }
    catch (error) { console.error('[Nex gifts]', error); }
  }
  return () => cleanups.forEach(stop => stop());
}

window.NexGiftCanvas = { NEX_GIFTS, mountNexGift, mountNexGiftGallery };

})();
