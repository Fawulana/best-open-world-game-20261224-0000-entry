// Painting the valley: a pre-rendered terrain canvas (meadows, river,
// lake, roads, fields) plus every prop and landmark drawn each frame in
// painter's order so the courier walks behind roofs and tree crowns.

import { WORLD, RIVER, LAKE, ROAD_LANES, ROAD_NODES, mulberry } from './world-data.js';

export const TERRAIN_SCALE = 0.5;

function blob(ctx, rng, cx, cy, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const ang = (i / n) * Math.PI * 2;
    const rr = r * (0.72 + rng() * 0.5);
    const x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr * 0.78;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function strokePath(ctx, pts, width, color, alpha = 1, dash = null) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i + 1 < pts.length; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  ctx.stroke();
  ctx.restore();
}

export function paintTerrain() {
  const c = document.createElement('canvas');
  c.width = WORLD.w * TERRAIN_SCALE;
  c.height = WORLD.h * TERRAIN_SCALE;
  const ctx = c.getContext('2d');
  ctx.scale(TERRAIN_SCALE, TERRAIN_SCALE);
  const rng = mulberry(4242);

  // Base meadow: a warm green wash, lighter to the south.
  const base = ctx.createLinearGradient(0, 0, 0, WORLD.h);
  base.addColorStop(0, '#5d8a52');
  base.addColorStop(0.45, '#6f9c57');
  base.addColorStop(1, '#86ab5e');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);

  // Mottled ground so no two screens of grass look alike.
  const patches = ['#679551', '#7aa65e', '#5c8a55', '#84b065', '#749c58'];
  for (let i = 0; i < 420; i++) {
    blob(ctx, rng, rng() * WORLD.w, rng() * WORLD.h, 60 + rng() * 190,
      patches[(rng() * patches.length) | 0], 0.35);
  }
  // Forest floor, dark and mossy.
  for (let i = 0; i < 90; i++) {
    const ang = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 640;
    blob(ctx, rng, 1750 + Math.cos(ang) * r, 560 + Math.sin(ang) * r * 0.8,
      90 + rng() * 150, '#46683f', 0.5);
  }
  // Mountain rock, grey-violet.
  for (let i = 0; i < 110; i++) {
    const ang = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 640;
    blob(ctx, rng, 3050 + Math.cos(ang) * r, 480 + Math.sin(ang) * r * 0.85,
      100 + rng() * 180, rng() < 0.5 ? '#7d7f8c' : '#8d8a94', 0.55);
  }
  // Golden crop fields west and south of the village.
  paintField(ctx, rng, 330, 1860, 560, 330, '#d9a84e', '#c2943c');
  paintField(ctx, rng, 1240, 1660, 620, 300, '#b7c25e', '#9cab4c');
  paintField(ctx, rng, 240, 640, 430, 280, '#cbb35a', '#b39a45');

  // Sandy shore, then the lake.
  ctx.save();
  ctx.fillStyle = '#e3cf9e';
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + 46, LAKE.ry + 40, 0, 0, Math.PI * 2);
  ctx.fill();
  const water = ctx.createRadialGradient(LAKE.x - 140, LAKE.y - 110, 80, LAKE.x, LAKE.y, LAKE.rx);
  water.addColorStop(0, '#5fb6c9');
  water.addColorStop(0.6, '#3f93b5');
  water.addColorStop(1, '#2e7396');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // River: pale banks, then the water itself.
  strokePath(ctx, RIVER, 128, '#e3cf9e');
  strokePath(ctx, RIVER, 104, '#57aec4');
  strokePath(ctx, RIVER, 74, '#3f93b5');
  strokePath(ctx, RIVER, 30, '#6fc3d4', 0.65);

  // Village plaza and lanes.
  blob(ctx, rng, 985, 1465, 300, '#cbb489', 0.85);
  blob(ctx, rng, 985, 1465, 215, '#d8c298', 0.9);

  // Roads: a darker edge, packed earth, and a worn centre line.
  for (const [a, b] of ROAD_LANES) {
    const pts = [ROAD_NODES[a], ROAD_NODES[b]];
    strokePath(ctx, pts, 54, '#a98f62');
    strokePath(ctx, pts, 44, '#c9ae7c');
    strokePath(ctx, pts, 30, '#d6bd8d');
  }
  for (const [a, b] of ROAD_LANES) {
    strokePath(ctx, [ROAD_NODES[a], ROAD_NODES[b]], 3, '#b89a68', 0.8, [14, 22]);
  }
  return c;
}

function paintField(ctx, rng, x, y, w, h, light, dark) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((rng() - 0.5) * 0.22);
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 46);
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 7;
  ctx.globalAlpha = 0.55;
  for (let ry = -h / 2 + 16; ry < h / 2; ry += 30) {
    ctx.beginPath();
    ctx.moveTo(-w / 2, ry);
    ctx.lineTo(w / 2, ry + 12);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- props -----------------------------------------------------------
export function drawProp(ctx, p, t, dusk) {
  const { x, y, s } = p;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (p.kind === 'pine') drawPine(ctx, p.seed);
  else if (p.kind === 'tree') drawRoundTree(ctx, p.seed, '#4e7d3e', '#6da352');
  else if (p.kind === 'blossom') drawRoundTree(ctx, p.seed, '#c97d9d', '#e8a8c0');
  else if (p.kind === 'house') drawHouse(ctx, p);
  else if (p.kind === 'stall') drawStall(ctx, p);
  else if (p.kind === 'rock') drawRock(ctx, p.seed);
  else if (p.kind === 'lantern') drawLanternPost(ctx, t, dusk, p.seed);
  else if (p.kind === 'flowers') drawFlowers(ctx, p.seed);
  else if (p.kind === 'tuft') drawTuft(ctx, p.seed);
  ctx.restore();
}

function shadow(ctx, rx, ry, alpha = 0.22) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#1d3319';
  ctx.beginPath();
  ctx.ellipse(6, 4, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPine(ctx, seed) {
  shadow(ctx, 30, 10);
  ctx.fillStyle = '#5d4230';
  ctx.fillRect(-4, -16, 8, 18);
  const tiers = [[-88, 40], [-64, 33], [-42, 26], [-22, 18]];
  const greens = ['#2e5c3a', '#356845', '#3e7550', '#48825a'];
  tiers.forEach(([top, half], i) => {
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.moveTo(0, top - 26);
    ctx.lineTo(half, top + 26);
    ctx.lineTo(half * 0.45, top + 26);
    ctx.lineTo(half * 0.7, top + 38);
    ctx.lineTo(-half * 0.7, top + 38);
    ctx.lineTo(-half * 0.45, top + 26);
    ctx.lineTo(-half, top + 26);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,240,200,0.16)';
  ctx.beginPath();
  ctx.moveTo(0, -114);
  ctx.lineTo(16, -60);
  ctx.lineTo(0, -60);
  ctx.closePath();
  ctx.fill();
  if (seed > 0.8) { // a dusting of snow on the high pines
    ctx.fillStyle = 'rgba(245,248,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(0, -114); ctx.lineTo(9, -96); ctx.lineTo(-9, -96);
    ctx.closePath(); ctx.fill();
  }
}

function drawRoundTree(ctx, seed, dark, light) {
  shadow(ctx, 34, 12);
  ctx.strokeStyle = '#5d4230';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(2, -34);
  ctx.moveTo(1, -22); ctx.lineTo(-16, -42);
  ctx.moveTo(1, -26); ctx.lineTo(17, -46);
  ctx.stroke();
  const puffs = [[0, -66, 38], [-30, -48, 27], [30, -50, 28], [-14, -82, 26], [16, -84, 24]];
  for (const [px, py, r] of puffs) {
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
  for (const [px, py, r] of puffs) {
    ctx.fillStyle = light;
    ctx.beginPath(); ctx.arc(px - r * 0.28, py - r * 0.3, r * 0.62, 0, Math.PI * 2); ctx.fill();
  }
  if (seed > 0.55) { // fruit or blossom flecks
    ctx.fillStyle = 'rgba(255,220,150,0.9)';
    for (let i = 0; i < 7; i++) {
      const a = seed * 40 + i * 2.4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 26, -62 + Math.sin(a) * 24, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawHouse(ctx, p) {
  shadow(ctx, 62, 20, 0.26);
  // Walls with timber framing.
  ctx.fillStyle = '#f0e2c4';
  ctx.fillRect(-46, -38, 92, 40);
  ctx.strokeStyle = '#8a6a48';
  ctx.lineWidth = 4;
  ctx.strokeRect(-46, -38, 92, 40);
  ctx.beginPath();
  ctx.moveTo(-46, -18); ctx.lineTo(46, -18);
  ctx.moveTo(-15, -38); ctx.lineTo(-15, 2);
  ctx.moveTo(16, -38); ctx.lineTo(16, 2);
  ctx.stroke();
  // Roof: two warm slopes with a ridge.
  ctx.fillStyle = p.roof;
  ctx.beginPath();
  ctx.moveTo(-58, -36); ctx.lineTo(0, -86); ctx.lineTo(58, -36);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(-58, -36); ctx.lineTo(0, -86); ctx.lineTo(0, -36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,20,0.35)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-58 + i * 14.5, -36 - i * 12.5 + 12);
    ctx.lineTo(58 - i * 14.5, -36 - i * 12.5 + 12);
    ctx.stroke();
  }
  // Chimney, door, lit windows, flower box.
  ctx.fillStyle = '#9d8d7d';
  ctx.fillRect(26, -84, 14, 26);
  ctx.fillStyle = '#6d4a2c';
  ctx.beginPath(); ctx.roundRect(-10, -30, 20, 32, 8); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-38, -30, 15, 15);
  ctx.fillRect(24, -30, 15, 15);
  ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 2.5;
  ctx.strokeRect(-38, -30, 15, 15);
  ctx.strokeRect(24, -30, 15, 15);
  ctx.fillStyle = '#c94f6d';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(-36 + i * 4, -12, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawStall(ctx, p) {
  shadow(ctx, 46, 14);
  ctx.fillStyle = '#8a6a48';
  ctx.fillRect(-40, -16, 80, 18);
  ctx.fillStyle = '#6d4a2c';
  ctx.fillRect(-40, -16, 80, 5);
  // Goods: little bright piles.
  const goods = ['#e0a83c', '#c94f4f', '#7db35e', '#e8d8b0'];
  goods.forEach((g, i) => {
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(-28 + i * 19, -20, 8, Math.PI, 0); ctx.fill();
  });
  // Striped awning on four poles.
  ctx.strokeStyle = '#5d4230'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-42, 0); ctx.lineTo(-42, -52);
  ctx.moveTo(42, 0); ctx.lineTo(42, -52);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f6ecd8' : p.roof;
    ctx.beginPath();
    ctx.moveTo(-50 + i * 16.6, -50);
    ctx.lineTo(-50 + (i + 1) * 16.6, -50);
    ctx.lineTo(-44 + (i + 1) * 16.6, -72);
    ctx.lineTo(-44 + i * 16.6, -72);
    ctx.closePath(); ctx.fill();
  }
}

function drawRock(ctx, seed) {
  shadow(ctx, 26, 9);
  ctx.fillStyle = '#8d8a94';
  ctx.beginPath();
  ctx.moveTo(-26, 2); ctx.lineTo(-14, -24 - seed * 14); ctx.lineTo(8, -34 - seed * 10);
  ctx.lineTo(26, -8); ctx.lineTo(20, 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8a5b0';
  ctx.beginPath();
  ctx.moveTo(-14, -24 - seed * 14); ctx.lineTo(8, -34 - seed * 10); ctx.lineTo(4, -4); ctx.lineTo(-12, -2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(245,248,255,0.9)';
  ctx.beginPath();
  ctx.moveTo(-6, -30 - seed * 12); ctx.lineTo(8, -34 - seed * 10); ctx.lineTo(12, -24); ctx.lineTo(-2, -22);
  ctx.closePath(); ctx.fill();
}

function drawLanternPost(ctx, t, dusk, seed) {
  shadow(ctx, 12, 5, 0.18);
  ctx.strokeStyle = '#4a3828';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, -52);
  ctx.lineTo(12, -52);
  ctx.stroke();
  const flicker = 0.85 + Math.sin(t * 7 + seed * 40) * 0.15;
  if (dusk > 0.08) {
    const glow = ctx.createRadialGradient(14, -42, 2, 14, -42, 74);
    glow.addColorStop(0, `rgba(255,196,96,${0.5 * dusk * flicker})`);
    glow.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(14, -42, 74, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(6, -54, 16, 4);
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath(); ctx.roundRect(8, -50, 12, 16, 4); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(14, -42, 3.6, 0, Math.PI * 2); ctx.fill();
}

function drawFlowers(ctx, seed) {
  const cols = ['#e87da0', '#f2d06b', '#ffffff', '#b48ce0'];
  for (let i = 0; i < 9; i++) {
    const a = seed * 90 + i * 2.7, r = 4 + ((i * 37) % 20);
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 0.55, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTuft(ctx, seed) {
  ctx.strokeStyle = 'rgba(62,110,52,0.8)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const lean = Math.sin(seed * 50 + i * 1.9) * 6;
    ctx.beginPath();
    ctx.moveTo((i - 2) * 5, 0);
    ctx.quadraticCurveTo((i - 2) * 5 + lean * 0.4, -9, (i - 2) * 5 + lean, -15 - (i % 3) * 3);
    ctx.stroke();
  }
}

// ---- landmarks -------------------------------------------------------
export function drawLandmark(ctx, lm, t, dusk) {
  ctx.save();
  ctx.translate(lm.x, lm.y);
  if (lm.kind === 'post') drawPostHouse(ctx);
  else if (lm.kind === 'windmill') drawWindmill(ctx, t);
  else if (lm.kind === 'lighthouse') drawLighthouse(ctx, t, dusk);
  else if (lm.kind === 'shrine') drawShrine(ctx, t);
  else if (lm.kind === 'stones') drawStones(ctx);
  else if (lm.kind === 'bridge') drawBridge(ctx);
  else if (lm.kind === 'dock') drawDock(ctx, t);
  else if (lm.kind === 'falls') drawFalls(ctx, t);
  else if (lm.kind === 'market') drawMarketSign(ctx);
  ctx.restore();
}

function drawPostHouse(ctx) {
  shadow(ctx, 86, 26, 0.28);
  ctx.fillStyle = '#f4e7c8';
  ctx.fillRect(-66, -56, 132, 58);
  ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 5;
  ctx.strokeRect(-66, -56, 132, 58);
  ctx.fillStyle = '#a83f34';
  ctx.beginPath();
  ctx.moveTo(-80, -54); ctx.lineTo(0, -118); ctx.lineTo(80, -54);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(-80, -54); ctx.lineTo(0, -118); ctx.lineTo(0, -54);
  ctx.closePath(); ctx.fill();
  // Clock tower with a bell.
  ctx.fillStyle = '#e8d8b0';
  ctx.fillRect(-17, -158, 34, 52);
  ctx.fillStyle = '#7d3c5e';
  ctx.beginPath();
  ctx.moveTo(-24, -156); ctx.lineTo(0, -192); ctx.lineTo(24, -156);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.beginPath(); ctx.arc(0, -134, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3828'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, -134, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -134); ctx.lineTo(0, -143);
  ctx.moveTo(0, -134); ctx.lineTo(7, -131);
  ctx.stroke();
  // Door, windows, hanging sign.
  ctx.fillStyle = '#5e3a24';
  ctx.beginPath(); ctx.roundRect(-14, -44, 28, 46, 12); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-54, -42, 20, 20);
  ctx.fillRect(34, -42, 20, 20);
  ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 3;
  ctx.strokeRect(-54, -42, 20, 20);
  ctx.strokeRect(34, -42, 20, 20);
  ctx.fillStyle = '#6d4a2c';
  ctx.fillRect(52, -78, 44, 22);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('POST', 74, -63);
  // Parcels stacked by the door.
  ctx.fillStyle = '#c9a468';
  ctx.fillRect(-58, -14, 24, 16);
  ctx.fillRect(-52, -28, 18, 14);
  ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 2;
  ctx.strokeRect(-58, -14, 24, 16);
  ctx.strokeRect(-52, -28, 18, 14);
}

function drawWindmill(ctx, t) {
  shadow(ctx, 64, 20, 0.26);
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-40, 0); ctx.lineTo(-26, -128); ctx.lineTo(26, -128); ctx.lineTo(40, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,90,60,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, -128); ctx.lineTo(26, -128); ctx.lineTo(40, 0); ctx.lineTo(0, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8c5a3c';
  ctx.beginPath();
  ctx.moveTo(-34, -126); ctx.lineTo(0, -168); ctx.lineTo(34, -126);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5e3a24';
  ctx.beginPath(); ctx.roundRect(-11, -40, 22, 40, 10); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-8, -104, 16, 16);
  ctx.fillRect(-14, -72, 12, 12);
  // Four lattice sails, turning in the hill wind.
  ctx.save();
  ctx.translate(0, -138);
  ctx.rotate(t * 0.35);
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.fillStyle = '#f6ecd8';
    ctx.beginPath();
    ctx.moveTo(6, 0); ctx.lineTo(14, -104); ctx.lineTo(38, -100); ctx.lineTo(22, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -106); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#6d4a2c';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Sacks of grain.
  ctx.fillStyle = '#d8bd8a';
  ctx.beginPath(); ctx.ellipse(-52, -6, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-34, -4, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
}

function drawLighthouse(ctx, t, dusk) {
  shadow(ctx, 52, 18, 0.26);
  // Striped tower.
  for (let i = 0; i < 5; i++) {
    const y0 = -i * 34, w0 = 34 - i * 3.4, w1 = 34 - (i + 1) * 3.4;
    ctx.fillStyle = i % 2 ? '#f2ead8' : '#c94f4f';
    ctx.beginPath();
    ctx.moveTo(-w0, y0); ctx.lineTo(w0, y0); ctx.lineTo(w1, y0 - 34); ctx.lineTo(-w1, y0 - 34);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(-24, -186, 48, 10);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-15, -212, 30, 26);
  ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 4;
  ctx.strokeRect(-15, -212, 30, 26);
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath();
  ctx.moveTo(-22, -212); ctx.lineTo(0, -238); ctx.lineTo(22, -212);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5e3a24';
  ctx.beginPath(); ctx.roundRect(-10, -36, 20, 36, 9); ctx.fill();
  // The sweeping beam, brightest after dark.
  const beam = 0.25 + dusk * 0.75;
  const ang = Math.sin(t * 0.45) * 0.9 - 0.4;
  ctx.save();
  ctx.translate(0, -199);
  ctx.rotate(ang);
  const grad = ctx.createLinearGradient(0, 0, 420, 0);
  grad.addColorStop(0, `rgba(255,230,160,${0.5 * beam})`);
  grad.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(420, -52); ctx.lineTo(420, 52);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  const glow = ctx.createRadialGradient(0, -199, 2, 0, -199, 90);
  glow.addColorStop(0, `rgba(255,220,140,${0.65 * beam})`);
  glow.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, -199, 90, 0, Math.PI * 2); ctx.fill();
}

function drawShrine(ctx, t) {
  shadow(ctx, 70, 20, 0.26);
  // Stone terrace and steps.
  ctx.fillStyle = '#9d9aa4';
  ctx.beginPath(); ctx.ellipse(0, 6, 86, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b0adb6';
  ctx.beginPath(); ctx.ellipse(0, 0, 70, 24, 0, 0, Math.PI * 2); ctx.fill();
  // Vermilion gate.
  ctx.fillStyle = '#b03a30';
  ctx.fillRect(-52, -108, 13, 108);
  ctx.fillRect(39, -108, 13, 108);
  ctx.beginPath();
  ctx.moveTo(-76, -118); ctx.quadraticCurveTo(0, -134, 76, -118);
  ctx.lineTo(70, -102); ctx.quadraticCurveTo(0, -116, -70, -102);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-58, -88, 116, 10);
  // Hanging wind-bells that sway.
  for (let i = 0; i < 5; i++) {
    const bx = -44 + i * 22, sway = Math.sin(t * 2.2 + i * 1.3) * 4;
    ctx.strokeStyle = '#e8d8b0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx, -78); ctx.lineTo(bx + sway, -58); ctx.stroke();
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath(); ctx.arc(bx + sway, -52, 6, 0, Math.PI * 2); ctx.fill();
  }
  // Prayer flags strung to two poles.
  const flagCols = ['#4f7db3', '#f2ead8', '#c94f4f', '#4f9d69', '#e8b13c'];
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = 'rgba(60,50,40,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dir * 52, -104);
    ctx.quadraticCurveTo(dir * 96, -76, dir * 128, -92);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const fx = dir * (62 + i * 15), fy = -96 + Math.sin(i * 1.2) * 6 + i * 1.5;
      ctx.fillStyle = flagCols[i];
      ctx.fillRect(fx - 6, fy, 12, 15);
    }
  }
  // Stone lanterns.
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#8d8a94';
    ctx.fillRect(dir * 66 - 5, -34, 10, 34);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(dir * 66 - 8, -48, 16, 14);
    ctx.fillStyle = '#6d6a74';
    ctx.beginPath();
    ctx.moveTo(dir * 66 - 13, -48); ctx.lineTo(dir * 66, -60); ctx.lineTo(dir * 66 + 13, -48);
    ctx.closePath(); ctx.fill();
  }
}

function drawStones(ctx) {
  shadow(ctx, 80, 22, 0.24);
  const stones = [[-58, 0, 92, -0.1], [-20, 6, 118, 0.06], [22, 4, 104, -0.05], [60, 8, 78, 0.12]];
  for (const [sx, sy, h, lean] of stones) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(lean);
    ctx.fillStyle = '#8d8a94';
    ctx.beginPath();
    ctx.moveTo(-17, 0); ctx.lineTo(-13, -h); ctx.quadraticCurveTo(0, -h - 14, 13, -h);
    ctx.lineTo(17, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a8a5b0';
    ctx.beginPath();
    ctx.moveTo(-13, -h); ctx.quadraticCurveTo(0, -h - 14, 13, -h); ctx.lineTo(6, 0); ctx.lineTo(-6, 0);
    ctx.closePath(); ctx.fill();
    // Carved spiral, faint with age.
    ctx.strokeStyle = 'rgba(70,66,80,0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 4.4; a += 0.35) {
      const r = 2 + a * 1.7;
      const px = Math.cos(a) * r, py = -h * 0.58 + Math.sin(a) * r;
      if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawBridge(ctx) {
  // Stone arch deck across the river, planked and railed.
  ctx.fillStyle = '#9d8d7d';
  ctx.beginPath();
  ctx.moveTo(-165, 34); ctx.quadraticCurveTo(0, -6, 165, 34);
  ctx.lineTo(165, 52); ctx.quadraticCurveTo(0, 16, -165, 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b89a72';
  ctx.beginPath();
  ctx.moveTo(-165, 30); ctx.quadraticCurveTo(0, -12, 165, 30);
  ctx.lineTo(165, 40); ctx.quadraticCurveTo(0, 0, -165, 40);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,40,0.55)';
  ctx.lineWidth = 3;
  for (let i = -7; i <= 7; i++) {
    const px = i * 22, py = 14 - Math.cos((i / 7) * Math.PI * 0.5) * 22;
    ctx.beginPath(); ctx.moveTo(px, py - 14); ctx.lineTo(px, py + 16); ctx.stroke();
  }
  // Rails with lanterns at both ends.
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#6d4a2c';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-165, 30 + side * 26);
    ctx.quadraticCurveTo(0, -14 + side * 26, 165, 30 + side * 26);
    ctx.stroke();
    for (let i = -4; i <= 4; i++) {
      const px = i * 40, py = 8 - Math.cos((i / 4) * Math.PI * 0.5) * 20 + side * 26;
      ctx.beginPath(); ctx.moveTo(px, py + 14); ctx.lineTo(px, py - 8); ctx.stroke();
    }
  }
  ctx.fillStyle = '#6d4a2c';
  ctx.fillRect(-14, -66, 62, 24);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TROLLFREE', 17, -50);
}

function drawDock(ctx, t) {
  // Plank jetty reaching into the lake, a moored boat bobbing.
  ctx.fillStyle = '#a8845c';
  ctx.fillRect(-30, -16, 190, 34);
  ctx.strokeStyle = 'rgba(90,64,40,0.6)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(-22 + i * 22, -16); ctx.lineTo(-22 + i * 22, 18); ctx.stroke();
  }
  ctx.fillStyle = '#6d4a2c';
  for (const px of [-20, 60, 140]) { ctx.fillRect(px, -24, 9, 12); ctx.fillRect(px, 14, 9, 12); }
  const bob = Math.sin(t * 1.6) * 3;
  ctx.save();
  ctx.translate(120, 52 + bob);
  ctx.rotate(Math.sin(t * 1.6 + 1) * 0.04);
  ctx.fillStyle = '#7d4a34';
  ctx.beginPath();
  ctx.moveTo(-58, 0); ctx.quadraticCurveTo(0, 26, 58, 0);
  ctx.lineTo(44, -14); ctx.lineTo(-44, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8845c';
  ctx.fillRect(-40, -16, 80, 7);
  ctx.strokeStyle = '#5d4230'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, -66); ctx.stroke();
  ctx.fillStyle = '#f6ecd8';
  ctx.beginPath();
  ctx.moveTo(2, -64); ctx.lineTo(2, -18); ctx.lineTo(34, -18);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // Crates and barrels waiting for the ferry.
  ctx.fillStyle = '#c9a468';
  ctx.fillRect(-64, -34, 26, 22);
  ctx.fillRect(-58, -54, 20, 20);
  ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 2;
  ctx.strokeRect(-64, -34, 26, 22);
  ctx.fillStyle = '#8c5a3c';
  ctx.beginPath(); ctx.ellipse(-84, -14, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
}

function drawFalls(ctx, t) {
  // Rocky lip and a sheet of falling water into the river's start.
  ctx.fillStyle = '#8d8a94';
  ctx.beginPath();
  ctx.moveTo(-90, 30); ctx.lineTo(-60, -70); ctx.lineTo(-16, -104); ctx.lineTo(40, -96);
  ctx.lineTo(84, -40); ctx.lineTo(92, 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8a5b0';
  ctx.beginPath();
  ctx.moveTo(-60, -70); ctx.lineTo(-16, -104); ctx.lineTo(10, -30); ctx.lineTo(-30, 30); ctx.lineTo(-70, 30);
  ctx.closePath(); ctx.fill();
  const grad = ctx.createLinearGradient(0, -96, 0, 40);
  grad.addColorStop(0, 'rgba(220,245,255,0.95)');
  grad.addColorStop(1, 'rgba(140,210,230,0.75)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-14, -98); ctx.lineTo(30, -94); ctx.lineTo(38, 36); ctx.lineTo(-22, 36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const fx = -8 + i * 11, off = (t * 90 + i * 34) % 120;
    ctx.beginPath();
    ctx.moveTo(fx, -92 + off);
    ctx.lineTo(fx + 2, -66 + off);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240,252,255,0.85)';
  for (let i = 0; i < 6; i++) {
    const fx = -16 + i * 11, fy = 38 + Math.sin(t * 3 + i * 2.1) * 4;
    ctx.beginPath(); ctx.arc(fx, fy, 8 + (i % 3) * 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawMarketSign(ctx) {
  // Bunting strung over the market square.
  const cols = ['#c94f4f', '#e8b13c', '#4f9d69', '#4f7db3', '#e87da0'];
  for (const [x0, y0, x1, y1] of [[-150, -120, 150, -120], [-150, -40, 150, -40]]) {
    ctx.strokeStyle = 'rgba(80,60,40,0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(0, y0 + 44, x1, y1);
    ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const tt = (i + 0.5) / 11;
      const fx = x0 + (x1 - x0) * tt;
      const fy = y0 + Math.sin(tt * Math.PI) * 40;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(fx - 9, fy); ctx.lineTo(fx + 9, fy); ctx.lineTo(fx, fy + 18);
      ctx.closePath(); ctx.fill();
    }
  }
}

// Animated water sparkle, drawn over the terrain each frame.
export function drawWaterSparkle(ctx, cam, view, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  const rng = mulberry(99);
  for (let i = 0; i < 260; i++) {
    const x = 1900 + rng() * 1650, y = 120 + rng() * 2150;
    if (x < cam.x - 40 || x > cam.x + view.w + 40 || y < cam.y - 40 || y > cam.y + view.h + 40) continue;
    const tw = Math.sin(t * 2.4 + i * 1.7);
    if (tw < 0.35) continue;
    ctx.globalAlpha = (tw - 0.35) * 0.7;
    ctx.beginPath();
    ctx.ellipse(x, y, 9 + (i % 4) * 3, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
