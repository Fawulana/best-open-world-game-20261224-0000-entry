// Emberfall Vale — a lantern-lit open world. You are the valley courier:
// six parcels to carry across meadow, pine forest, river bridge, mountain
// pass and lake shore, on foot or by pony cart, home before dark.
//
// This module owns the game state and loop: input, movement and collision,
// the delivery chain, the day cycle, weather and camera. Painting lives in
// art.js / actors.js / hud.js; the valley layout in world-data.js.

import {
  WORLD, LANDMARKS, DELIVERIES, VILLAGERS, buildProps, buildShards,
  landmarkById, routePoints, inWater, onBridge, nearRoad, biomeAt, mulberry,
} from './world-data.js';
import { paintTerrain, drawProp, drawLandmark, drawWaterSparkle, TERRAIN_SCALE } from './art.js';
import { drawCourier, drawVillager, drawCart, drawShard, drawBeacon } from './actors.js';
import {
  drawTaskCard, drawMinimap, drawCompass, drawStatusBar, drawToast,
  drawInteractPrompt, drawBigMap, drawTitleScreen, drawPauseScreen, drawCompleteScreen,
} from './hud.js';
import { ValleyAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const view = { w: 1280, h: 720 };

function fitCanvas() {
  view.w = window.innerWidth;
  view.h = window.innerHeight;
  canvas.width = view.w;
  canvas.height = view.h;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const terrain = paintTerrain();
const props = buildProps();
const audio = new ValleyAudio();

// ---- state -----------------------------------------------------------
const state = {
  mode: 'title', // title | play | pause | map | complete
  t: 0,
  clockMinutes: 9 * 60 + 20, // the round begins mid-morning
  questIndex: 0,
  marks: 0,
  shards: 0,
  shardList: buildShards(),
  toast: null,
  elapsed: 0,
  distance: 0,
  stamina: 1,
  driving: false,
  heading: -Math.PI / 2,
  speedNow: 0,
  biome: 'Lanternwick Village',
  route: [],
  playButton: null,
  clickTarget: null,
};

const player = {
  x: 900, y: 1585, vx: 0, vy: 0, facing: 1, walkPhase: 0, speedNow: 0,
};
const cart = {
  x: 985, y: 1605, angle: -0.35, wheel: 0, speedNow: 0,
};
const villagers = VILLAGERS.map((v, i) => ({
  ...v, x: v.home[0], y: v.home[1], tx: v.home[0], ty: v.home[1],
  facing: 1, walkPhase: i * 1.7, moving: false, phase: i * 2.3, wait: i * 1.3,
}));
const camera = { x: 0, y: 0 };
const keys = new Set();
const particles = [];
const petals = [];
{
  const rng = mulberry(31337);
  for (let i = 0; i < 70; i++) {
    petals.push({ x: rng(), y: rng(), s: 0.6 + rng(), ph: rng() * 9, drift: 12 + rng() * 26 });
  }
}

const delivery = () => DELIVERIES[state.questIndex] || null;
const destLandmark = () => {
  const d = delivery();
  return d ? landmarkById(d.to) : null;
};

function refreshRoute() {
  const d = delivery();
  if (!d) { state.route = []; return; }
  const pts = routePoints(d.route);
  // Skip road nodes already behind the courier so the dots lead forward.
  let nearest = 0, best = Infinity;
  pts.forEach(([x, y], i) => {
    const dd = Math.hypot(x - player.x, y - player.y);
    if (dd < best) { best = dd; nearest = i; }
  });
  state.route = pts.slice(Math.min(nearest + 1, pts.length - 1));
  if (state.route.length === 0) state.route = [pts[pts.length - 1]];
}

function toast(text) {
  state.toast = { text, ttl: 3.6 };
  statusLine.textContent = text;
}

// ---- input -----------------------------------------------------------
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);
  audio.wake();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (state.mode === 'title' && (k === 'enter' || k === ' ')) startRound();
  else if (state.mode === 'complete' && k === 'enter') resetRound();
  else if (k === 'p' || k === 'escape') {
    if (state.mode === 'play') state.mode = 'pause';
    else if (state.mode === 'pause') state.mode = 'play';
    else if (state.mode === 'map') state.mode = 'play';
  } else if (k === 'm') {
    if (state.mode === 'play') state.mode = 'map';
    else if (state.mode === 'map') state.mode = 'play';
  } else if (k === 'e' && state.mode === 'play') toggleCart();
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointerdown', (e) => {
  audio.wake();
  if (state.mode === 'title') {
    const b = state.playButton;
    if (b && e.clientX >= b.bx && e.clientX <= b.bx + b.bw &&
        e.clientY >= b.by && e.clientY <= b.by + b.bh) startRound();
    return;
  }
  if (state.mode !== 'play') return;
  const wx = camera.x + e.clientX, wy = camera.y + e.clientY;
  state.clickTarget = { x: wx, y: wy };
  spawnRing(wx, wy);
});

function startRound() {
  state.mode = 'play';
  toast('First parcel: barley seed for the windmill');
  refreshRoute();
}

function resetRound() {
  state.questIndex = 0;
  state.marks = 0;
  state.shards = 0;
  state.shardList = buildShards();
  state.elapsed = 0;
  state.distance = 0;
  state.clockMinutes = 9 * 60 + 20;
  state.driving = false;
  player.x = 900; player.y = 1585;
  cart.x = 985; cart.y = 1605; cart.angle = -0.35;
  state.mode = 'play';
  toast('A new morning, a new round of parcels');
  refreshRoute();
}

function toggleCart() {
  if (state.driving) {
    state.driving = false;
    player.x = cart.x + Math.cos(cart.angle + Math.PI / 2) * 56;
    player.y = cart.y + Math.sin(cart.angle + Math.PI / 2) * 56 + 10;
    toast('You hop down. Biscuit the pony waits patiently.');
  } else if (Math.hypot(player.x - cart.x, player.y - cart.y) < 110) {
    state.driving = true;
    state.clickTarget = null;
    audio.cartBell();
    toast('Driving the lantern cart — roads are fastest');
  }
}

// ---- simulation ------------------------------------------------------
function blocked(x, y) {
  if (x < 46 || y < 60 || x > WORLD.w - 46 || y > WORLD.h - 30) return true;
  if (inWater(x, y) && !onBridge(x, y)) return true;
  for (const lm of LANDMARKS) {
    if (lm.kind === 'bridge' || lm.kind === 'dock' || lm.kind === 'market') continue;
    if (Math.hypot(x - lm.x, y - lm.y + 8) < 52) return true;
  }
  return false;
}

function propCollision(x, y) {
  for (const p of props) {
    if (p.kind !== 'house' && p.kind !== 'pine' && p.kind !== 'tree' && p.kind !== 'blossom') continue;
    const r = (p.kind === 'house' ? 52 : 17) * p.s;
    if (Math.abs(p.x - x) > r + 20 || Math.abs(p.y - y) > r + 20) continue;
    if (Math.hypot(x - p.x, y - p.y + 4) < r) return true;
  }
  return false;
}

function tryMove(body, dx, dy) {
  if (!blocked(body.x + dx, body.y) && !propCollision(body.x + dx, body.y)) body.x += dx;
  if (!blocked(body.x, body.y + dy) && !propCollision(body.x, body.y + dy)) body.y += dy;
}

function updatePlayer(dt) {
  let ix = 0, iy = 0;
  if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
  if (keys.has('d') || keys.has('arrowright')) ix += 1;
  if (keys.has('w') || keys.has('arrowup')) iy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) iy += 1;
  if (ix !== 0 || iy !== 0) state.clickTarget = null;
  else if (state.clickTarget) {
    const dx = state.clickTarget.x - player.x, dy = state.clickTarget.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d < 14) state.clickTarget = null;
    else { ix = dx / d; iy = dy / d; }
  }
  const len = Math.hypot(ix, iy);
  const sprinting = (keys.has('shift')) && state.stamina > 0.02 && len > 0;
  state.stamina = Math.max(0, Math.min(1,
    state.stamina + (sprinting ? -dt * 0.32 : dt * 0.22)));
  let speed = sprinting ? 335 : 218;
  if (nearRoad(player.x, player.y, 34)) speed *= 1.14;
  else if (biomeAt(player.x, player.y) === 'Pinewhisper Forest') speed *= 0.86;

  const tx = len > 0 ? (ix / (len || 1)) * speed : 0;
  const ty = len > 0 ? (iy / (len || 1)) * speed : 0;
  const ease = 1 - Math.exp(-dt * 9);
  player.vx += (tx - player.vx) * ease;
  player.vy += (ty - player.vy) * ease;
  const beforeX = player.x, beforeY = player.y;
  tryMove(player, player.vx * dt, player.vy * dt);
  const moved = Math.hypot(player.x - beforeX, player.y - beforeY);
  state.distance += moved;
  player.speedNow = dt > 0 ? moved / dt : 0;
  state.speedNow = player.speedNow;
  if (player.speedNow > 16) {
    player.walkPhase += dt * (sprinting ? 13.5 : 10.5);
    state.heading = Math.atan2(player.vy, player.vx);
    if (Math.abs(player.vx) > 24) player.facing = player.vx > 0 ? 1 : -1;
    if (Math.sin(player.walkPhase) > 0.96 && Math.random() < 0.5) audio.footstep();
    if (sprinting && Math.random() < 0.35) spawnDust(player.x, player.y + 4);
  }
}

function updateCart(dt) {
  let ix = 0, iy = 0;
  if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
  if (keys.has('d') || keys.has('arrowright')) ix += 1;
  if (keys.has('w') || keys.has('arrowup')) iy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) iy += 1;
  const len = Math.hypot(ix, iy);
  let speed = 0;
  if (len > 0) {
    const want = Math.atan2(iy, ix);
    let turn = want - cart.angle;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    cart.angle += Math.max(-dt * 2.6, Math.min(dt * 2.6, turn));
    speed = nearRoad(cart.x, cart.y, 40) ? 472 : 330;
    if (keys.has('shift')) speed *= 1.22;
  }
  const beforeX = cart.x, beforeY = cart.y;
  if (speed > 0) {
    tryMove(cart, Math.cos(cart.angle) * speed * dt, Math.sin(cart.angle) * speed * dt);
  }
  const moved = Math.hypot(cart.x - beforeX, cart.y - beforeY);
  state.distance += moved;
  cart.speedNow = dt > 0 ? moved / dt : 0;
  state.speedNow = cart.speedNow;
  cart.wheel += moved / 21;
  player.x = cart.x; player.y = cart.y;
  player.speedNow = cart.speedNow;
  state.heading = cart.angle;
  if (cart.speedNow > 60 && Math.random() < 0.55) {
    spawnDust(cart.x - Math.cos(cart.angle) * 46, cart.y - Math.sin(cart.angle) * 46 + 16);
  }
}

function updateVillagers(dt) {
  for (const v of villagers) {
    const dx = v.tx - v.x, dy = v.ty - v.y;
    const d = Math.hypot(dx, dy);
    if (d < 12) {
      v.moving = false;
      v.wait -= dt;
      if (v.wait <= 0) {
        v.wait = 2.5 + Math.random() * 4;
        const ang = Math.random() * Math.PI * 2, r = 40 + Math.random() * 130;
        v.tx = v.home[0] + Math.cos(ang) * r;
        v.ty = v.home[1] + Math.sin(ang) * r * 0.7;
        if (blocked(v.tx, v.ty)) { v.tx = v.home[0]; v.ty = v.home[1]; }
      }
    } else {
      v.moving = true;
      const sp = 62;
      v.x += (dx / d) * sp * dt;
      v.y += (dy / d) * sp * dt;
      v.walkPhase += dt * 8.5;
      if (Math.abs(dx) > 6) v.facing = dx > 0 ? 1 : -1;
    }
  }
}

function checkPickupsAndDelivery() {
  for (const shard of state.shardList) {
    if (!shard.taken && Math.hypot(player.x - shard.x, player.y - shard.y) < 42) {
      shard.taken = true;
      state.shards++;
      audio.shardFound();
      toast(`Ember shard gathered — ${state.shards} of 24`);
      spawnBurst(shard.x, shard.y, '#ffb347');
    }
  }
  const d = delivery();
  const dest = destLandmark();
  if (d && dest && Math.hypot(player.x - dest.x, player.y - dest.y) < 118) {
    state.marks += d.reward;
    state.questIndex++;
    audio.parcelDelivered();
    spawnBurst(dest.x, dest.y - 60, '#ffd98a');
    const next = delivery();
    if (next) {
      toast(`Delivered to ${dest.name}! +${d.reward} embermarks — next: ${landmarkById(next.to).name}`);
      refreshRoute();
    } else {
      state.mode = 'complete';
      toast('Every parcel delivered. Home before dark.');
    }
  }
}

// ---- particles -------------------------------------------------------
function spawnDust(x, y) {
  particles.push({ x, y, vx: (Math.random() - 0.5) * 26, vy: -14 - Math.random() * 18,
    life: 0.7, max: 0.7, r: 5 + Math.random() * 7, color: 'rgba(216,194,152,0.5)' });
}
function spawnBurst(x, y, color) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    particles.push({ x, y, vx: Math.cos(a) * (60 + Math.random() * 90),
      vy: Math.sin(a) * (60 + Math.random() * 90) - 40,
      life: 0.9, max: 0.9, r: 3.4, color });
  }
}
function spawnRing(x, y) {
  particles.push({ x, y, vx: 0, vy: 0, life: 0.55, max: 0.55, r: 6, ring: true, color: '#ffd98a' });
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.ring ? 0 : 60) * dt;
  }
}

// ---- light and clock -------------------------------------------------
function duskAmount() {
  const h = state.clockMinutes / 60;
  if (h < 6) return 1;
  if (h < 8) return 1 - (h - 6) / 2;
  if (h < 16.5) return 0;
  if (h < 19.5) return (h - 16.5) / 3;
  return 1;
}
function clockText() {
  const mins = Math.floor(state.clockMinutes) % (24 * 60);
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}
function daypartText() {
  const h = state.clockMinutes / 60;
  if (h < 6.5) return 'deep night';
  if (h < 9) return 'morning';
  if (h < 12) return 'late morning';
  if (h < 15) return 'afternoon';
  if (h < 17.5) return 'golden hour';
  if (h < 19.5) return 'dusk — lanterns lit';
  return 'night';
}

// ---- rendering -------------------------------------------------------
function drawWorld() {
  const dusk = duskAmount();
  const lookX = state.driving ? Math.cos(cart.angle) * 90 : player.vx * 0.22;
  const lookY = state.driving ? Math.sin(cart.angle) * 60 : player.vy * 0.18;
  const targetX = Math.max(0, Math.min(WORLD.w - view.w, player.x + lookX - view.w / 2));
  const targetY = Math.max(0, Math.min(WORLD.h - view.h, player.y + lookY - view.h / 2));
  if (state.snapCamera) { camera.x = targetX; camera.y = targetY; state.snapCamera = false; }
  else {
    camera.x += (targetX - camera.x) * 0.08;
    camera.y += (targetY - camera.y) * 0.08;
  }

  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  ctx.drawImage(terrain, 0, 0, WORLD.w, WORLD.h);
  drawWaterSparkle(ctx, camera, view, state.t);

  // Everything with a y, in painter's order.
  const drawables = [];
  for (const p of props) {
    if (p.x < camera.x - 160 || p.x > camera.x + view.w + 160 ||
        p.y < camera.y - 220 || p.y > camera.y + view.h + 120) continue;
    drawables.push({ y: p.y, draw: () => drawProp(ctx, p, state.t, dusk) });
  }
  for (const lm of LANDMARKS) {
    drawables.push({ y: lm.y + 4, draw: () => drawLandmark(ctx, lm, state.t, dusk) });
  }
  for (const shard of state.shardList) {
    if (!shard.taken) drawables.push({ y: shard.y, draw: () => drawShard(ctx, shard, state.t) });
  }
  for (const v of villagers) {
    drawables.push({ y: v.y, draw: () => drawVillager(ctx, v, state.t, state.mode !== 'title') });
  }
  drawables.push({ y: cart.y + 6, draw: () => drawCart(ctx, cart, state.t, dusk, state.driving) });
  if (!state.driving) {
    drawables.push({ y: player.y, draw: () => drawCourier(ctx, player, state.t, dusk) });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  // The dotted delivery route along the roads.
  if (state.route.length > 0 && state.mode !== 'title') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,207,100,0.95)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.setLineDash([2, 26]);
    ctx.lineDashOffset = -state.t * 60;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    for (const [rx, ry] of state.route) ctx.lineTo(rx, ry);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,243,207,0.9)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
  }


  const dest = destLandmark();
  if (dest && state.mode !== 'title') drawBeacon(ctx, dest.x, dest.y, state.t);

  // Particles.
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    if (p.ring) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 10 + (1 - p.life / p.max) * 34, 5 + (1 - p.life / p.max) * 15, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();

  drawAtmosphere(dusk);
}

function drawAtmosphere(dusk) {
  // Drifting petals and pollen, always on the valley breeze.
  ctx.save();
  for (const petal of petals) {
    const px = ((petal.x * view.w + state.t * petal.drift) % (view.w + 60)) - 30;
    const py = ((petal.y * view.h + state.t * 14 * petal.s) % (view.h + 40)) - 20 +
      Math.sin(state.t * 1.6 + petal.ph) * 12;
    ctx.globalAlpha = 0.35 + dusk * 0.3;
    ctx.fillStyle = dusk > 0.45 ? '#ffd98a' : '#fff3e0';
    ctx.beginPath();
    ctx.ellipse(px, py, 3.6 * petal.s, 2.2 * petal.s, petal.ph + state.t, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Golden-hour wash, then night blue, then a soft vignette.
  if (dusk > 0.02) {
    const warm = ctx.createLinearGradient(0, 0, view.w, view.h);
    warm.addColorStop(0, `rgba(255,150,70,${0.16 * Math.min(1, dusk * 1.6)})`);
    warm.addColorStop(1, `rgba(70,60,130,${0.3 * dusk})`);
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  const vig = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.42, view.w / 2, view.h / 2, view.h * 0.95);
  vig.addColorStop(0, 'rgba(20,26,30,0)');
  vig.addColorStop(1, 'rgba(20,26,30,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, view.w, view.h);
}

function hudState() {
  const d = delivery();
  const dest = destLandmark();
  const mins = Math.floor(state.elapsed / 60), secs = Math.floor(state.elapsed % 60);
  return {
    t: state.t, player, cart, route: state.route, delivery: d,
    questIndex: state.questIndex,
    destName: dest ? dest.name : '', destId: dest ? dest.id : '',
    destX: dest ? dest.x : 0, destY: dest ? dest.y : 0,
    destDist: dest ? Math.hypot(dest.x - player.x, dest.y - player.y) / 9 : 0,
    biome: state.biome, heading: state.heading, driving: state.driving,
    speedNow: Math.max(state.speedNow, state.shotSpeed || 0), stamina: state.stamina,
    shards: state.shards, marks: state.marks, shardList: state.shardList,
    clock: clockText(), daypart: daypartText(),
    elapsedText: `${mins}m ${String(secs).padStart(2, '0')}s`,
    distanceText: `${(state.distance / 9000).toFixed(1)} km`,
    stars: 1 + (state.shards >= 8 ? 1 : 0) + (state.shards >= 18 || state.elapsed < 900 ? 1 : 0),
  };
}

function render() {
  ctx.fillStyle = '#5d8a52';
  ctx.fillRect(0, 0, view.w, view.h);
  drawWorld();
  const hs = hudState();
  if (state.mode === 'title') {
    state.playButton = drawTitleScreen(ctx, view, state.t);
    return;
  }
  drawTaskCard(ctx, hs);
  drawCompass(ctx, view, hs);
  drawMinimap(ctx, view, hs, terrain);
  drawStatusBar(ctx, view, hs);
  drawToast(ctx, view, state.toast);
  if (state.mode === 'play') {
    if (!state.driving && Math.hypot(player.x - cart.x, player.y - cart.y) < 110) {
      drawInteractPrompt(ctx, view, 'E — take the lantern cart (Biscuit is ready)');
    } else if (state.driving) {
      drawInteractPrompt(ctx, view, 'E — hop down and walk');
    }
  }
  if (state.mode === 'map') drawBigMap(ctx, view, hs);
  if (state.mode === 'pause') drawPauseScreen(ctx, view);
  if (state.mode === 'complete') drawCompleteScreen(ctx, view, hs);
}

// ---- main loop -------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.t += dt;
  if (state.toast) {
    state.toast.ttl -= dt;
    if (state.toast.ttl <= 0) state.toast = null;
  }
  if (state.mode === 'play') {
    state.elapsed += dt;
    state.clockMinutes += dt * 1.1; // a valley day in about twenty minutes
    if (state.driving) updateCart(dt); else updatePlayer(dt);
    checkPickupsAndDelivery();
    if ((state.frameCount = (state.frameCount || 0) + 1) % 30 === 0) refreshRoute();
    state.biome = biomeAt(player.x, player.y);
    audio.ambience(state.t, duskAmount());
  }
  if (state.mode === 'play' || state.mode === 'title') updateVillagers(dt);
  updateParticles(dt);
  render();
  requestAnimationFrame(frame);
}

function placeVillager(name, x, y) {
  const v = villagers.find((w) => w.name === name);
  if (v) { v.x = x; v.y = y; v.tx = x; v.ty = y; v.wait = 999; }
}

// ---- staged scenes for screenshots (?shot=cover|river|map|title) -----
function stageShot(name) {
  state.snapCamera = true;
  if (name === 'cover') {
    // Golden hour in Lanternwick: courier and cart by the post house,
    // market and villagers behind, route dots leading north.
    state.mode = 'play';
    state.clockMinutes = 17 * 60 + 35;
    state.questIndex = 0;
    state.shards = 3;
    state.marks = 0;
    player.x = 848; player.y = 1642; player.facing = 1; player.speedNow = 0;
    cart.x = 938; cart.y = 1752; cart.angle = -1.05;
    placeVillager('Wren', 796, 1552); placeVillager('Pell', 1092, 1508); placeVillager('Bram', 742, 1612);
    state.heading = -0.9;
    state.toast = null;
    refreshRoute();
  } else if (name === 'river') {
    // Dusk on Trollfree Bridge, driving the cart toward the shrine,
    // pine forest and the river below, lighthouse beam in the distance.
    state.mode = 'play';
    state.clockMinutes = 18 * 60 + 50;
    state.questIndex = 1;
    state.marks = 12;
    state.shards = 7;
    state.driving = true;
    cart.x = 2148; cart.y = 1182; cart.angle = 0.02; cart.speedNow = 300; state.shotSpeed = 348;
    player.x = cart.x; player.y = cart.y;
    state.heading = -0.12;
    state.speedNow = 300;
    state.toast = null;
    refreshRoute();
  } else if (name === 'map') {
    // The parchment valley map over a dusk meadow.
    state.mode = 'map';
    state.clockMinutes = 18 * 60 + 20;
    state.questIndex = 2;
    state.marks = 32;
    state.shards = 11;
    player.x = 1960; player.y = 1300; player.facing = 1;
    cart.x = 1890; cart.y = 1335; cart.angle = 0.4;
    state.heading = 0.5;
    state.toast = null;
    refreshRoute();
  } else if (name === 'title') {
    state.mode = 'title';
    state.clockMinutes = 17 * 60 + 50;
    player.x = 980; player.y = 1560;
    cart.x = 1090; cart.y = 1580; cart.angle = -0.4;
  }
  // Warm the scene so windmill, beam and petals sit in a pretty pose.
  state.t = 12.4;
  for (let i = 0; i < 40; i++) updateVillagers(0.05);
  refreshRoute();
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) stageShot(shot);
else refreshRoute();
statusLine.textContent = 'Emberfall Vale: deliver six parcels across the valley.';
requestAnimationFrame(frame);
