// The courier's satchel UI: task card, minimap, compass, the full
// parchment valley map, title / pause / completion screens and toasts.

import { WORLD, LANDMARKS, RIVER, LAKE, ROAD_LANES, ROAD_NODES } from './world-data.js';

const INK = '#2e2418';
const PAPER = 'rgba(250,241,220,0.94)';
const GOLD = '#c98a3d';

export function panel(ctx, x, y, w, h, r = 14) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,26,18,0.35)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = PAPER;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(138,106,72,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,138,61,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, r - 3); ctx.stroke();
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word; yy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function drawTaskCard(ctx, state) {
  const x = 18, y = 18, w = 322, h = state.delivery ? 138 : 96;
  panel(ctx, x, y, w, h);
  ctx.save();
  ctx.textAlign = 'left';
  // Wax-seal parcel icon.
  ctx.fillStyle = '#c9a468';
  ctx.beginPath(); ctx.roundRect(x + 16, y + 16, 34, 28, 5); ctx.fill();
  ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 30); ctx.lineTo(x + 50, y + 30);
  ctx.moveTo(x + 33, y + 16); ctx.lineTo(x + 33, y + 44);
  ctx.stroke();
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath(); ctx.arc(x + 33, y + 30, 5, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = GOLD;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillText(state.delivery ? `DELIVERY ${state.questIndex + 1} OF 6` : 'ALL DELIVERIES DONE', x + 62, y + 28);
  ctx.fillStyle = INK;
  ctx.font = '700 19px Georgia, serif';
  const title = state.delivery ? `To ${state.destName}` : 'The valley rests';
  ctx.fillText(title, x + 62, y + 52);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#5a4a34';
  if (state.delivery) {
    wrapText(ctx, `${state.delivery.parcel} — ${state.delivery.note}`, x + 18, y + 78, w - 36, 18);
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillStyle = '#8a5a24';
    const dist = Math.round(state.destDist);
    ctx.fillText(`◆ ${dist} m away  ·  reward ${state.delivery.reward} embermarks`, x + 18, y + h - 14);
  } else {
    wrapText(ctx, 'Every parcel home before dark. The lanterns are lit for you.', x + 18, y + 78, w - 36, 18);
  }
  ctx.restore();
}

export function drawMinimap(ctx, view, state, terrain) {
  const w = 252, h = 168;
  const x = view.w - w - 18, y = 18;
  panel(ctx, x, y, w, h + 30);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x + 8, y + 8, w - 16, h - 8, 10); ctx.clip();
  ctx.drawImage(terrain, x + 8, y + 8, w - 16, h - 8);
  const sx = (w - 16) / WORLD.w, sy = (h - 8) / WORLD.h;
  const px = (wx) => x + 8 + wx * sx, py = (wy) => y + 8 + wy * sy;
  // Route dots.
  if (state.route.length > 1) {
    ctx.strokeStyle = '#ffcf64';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -state.t * 22;
    ctx.beginPath();
    ctx.moveTo(px(state.player.x), py(state.player.y));
    for (const [rx, ry] of state.route) ctx.lineTo(px(rx), py(ry));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Landmarks and destination star.
  for (const lm of LANDMARKS) {
    ctx.fillStyle = '#fff8e6';
    ctx.strokeStyle = '#8a5a24';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(px(lm.x), py(lm.y), 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (state.delivery) {
    const dx = px(state.destX), dy = py(state.destY);
    ctx.fillStyle = '#c94f4f';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 ? 4.5 : 10;
      const vx = dx + Math.cos(a) * r, vy = dy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
    }
    ctx.closePath(); ctx.fill();
  }
  // Cart and courier.
  ctx.fillStyle = '#8c5a3c';
  ctx.beginPath(); ctx.arc(px(state.cart.x), py(state.cart.y), 4, 0, Math.PI * 2); ctx.fill();
  const pulse = 5.5 + Math.sin(state.t * 4) * 1.4;
  ctx.fillStyle = '#2e7d8c';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(px(state.player.x), py(state.player.y), pulse, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.fillStyle = INK;
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Emberfall Vale', x + 14, y + h + 22);
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillStyle = '#8a5a24';
  ctx.textAlign = 'right';
  ctx.fillText(state.biome, x + w - 14, y + h + 22);
  ctx.restore();
}

export function drawCompass(ctx, view, state) {
  const w = 380, x = view.w / 2 - w / 2, y = 16;
  panel(ctx, x, y, w, 40, 20);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x + 6, y + 4, w - 12, 32, 16); ctx.clip();
  ctx.textAlign = 'center';
  const dirs = [['N', -Math.PI / 2], ['NE', -Math.PI / 4], ['E', 0], ['SE', Math.PI / 4],
    ['S', Math.PI / 2], ['SW', (3 * Math.PI) / 4], ['W', Math.PI], ['NW', (-3 * Math.PI) / 4]];
  const heading = state.heading;
  for (const [label, ang] of dirs) {
    let rel = ang - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.15) continue;
    const cx = view.w / 2 + rel * 150;
    ctx.fillStyle = label === 'N' ? '#c94f4f' : INK;
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(label, cx, y + 27);
  }
  // Landmark ticks ride the compass ribbon.
  for (const lm of LANDMARKS) {
    const ang = Math.atan2(lm.y - state.player.y, lm.x - state.player.x);
    let rel = ang - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.15) continue;
    const cx = view.w / 2 + rel * 150;
    ctx.fillStyle = lm.id === state.destId ? '#c94f4f' : GOLD;
    ctx.beginPath();
    ctx.moveTo(cx, y + 33); ctx.lineTo(cx - 5, y + 25); ctx.lineTo(cx + 5, y + 25);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2e7d8c';
  ctx.beginPath();
  ctx.moveTo(view.w / 2, y + 8); ctx.lineTo(view.w / 2 - 6, y + 18); ctx.lineTo(view.w / 2 + 6, y + 18);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawStatusBar(ctx, view, state) {
  const x = 18, y = view.h - 76, w = 300, h = 58;
  panel(ctx, x, y, w, h);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText(state.driving ? 'Driving the lantern cart' : 'On foot', x + 16, y + 24);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = '#8a5a24';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(state.speedNow / 12)} km/h`, x + w - 16, y + 24);
  // Stamina.
  ctx.fillStyle = 'rgba(90,74,52,0.25)';
  ctx.beginPath(); ctx.roundRect(x + 16, y + 34, w - 32, 10, 5); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#4f9d69');
  grad.addColorStop(1, '#e8b13c');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x + 16, y + 34, (w - 32) * state.stamina, 10, 5); ctx.fill();
  ctx.restore();

  // Shards, embermarks and the valley clock, bottom right.
  const w2 = 300, x2 = view.w - w2 - 18;
  panel(ctx, x2, y, w2, h);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e08a2c';
  ctx.beginPath();
  ctx.moveTo(x2 + 26, y + 12); ctx.lineTo(x2 + 34, y + 26); ctx.lineTo(x2 + 26, y + 42); ctx.lineTo(x2 + 18, y + 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(`${state.shards} / 24 ember shards`, x2 + 44, y + 27);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = '#8a5a24';
  ctx.fillText(`${state.marks} embermarks`, x2 + 44, y + 47);
  ctx.textAlign = 'right';
  ctx.fillStyle = INK;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(state.clock, x2 + w2 - 16, y + 30);
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillStyle = '#8a5a24';
  ctx.fillText(state.daypart, x2 + w2 - 16, y + 47);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(253,246,224,0.92)';
  ctx.shadowColor = 'rgba(20,26,18,0.7)';
  ctx.shadowBlur = 6;
  ctx.fillText('WASD move · Shift sprint · E cart · M map · P pause · click to walk', view.w / 2, view.h - 22);
  ctx.restore();
}

export function drawToast(ctx, view, toast) {
  if (!toast) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, toast.ttl);
  ctx.font = '700 21px Georgia, serif';
  const w = ctx.measureText(toast.text).width + 56;
  panel(ctx, view.w / 2 - w / 2, 76, w, 52, 26);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(toast.text, view.w / 2, 110);
  ctx.restore();
}

export function drawInteractPrompt(ctx, view, text) {
  if (!text) return;
  ctx.save();
  ctx.font = '700 16px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 44;
  panel(ctx, view.w / 2 - w / 2, view.h - 140, w, 44, 22);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(text, view.w / 2, view.h - 112);
  ctx.restore();
}

// The full parchment map: biomes, river, lake, roads, every landmark
// named, the delivery route and the courier.
export function drawBigMap(ctx, view, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,30,26,0.55)';
  ctx.fillRect(0, 0, view.w, view.h);
  const w = Math.min(view.w - 90, 1060), h = Math.min(view.h - 80, 640);
  const x = (view.w - w) / 2, y = (view.h - h) / 2;
  panel(ctx, x, y, w, h, 20);
  const mx = x + 34, my = y + 64, mw = w - 68, mh = h - 116;
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  const px = (wx) => mx + wx * sx, py = (wy) => my + wy * sy;

  ctx.save();
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 14); ctx.clip();
  const ground = ctx.createLinearGradient(0, my, 0, my + mh);
  ground.addColorStop(0, '#7fae62');
  ground.addColorStop(1, '#97bc6c');
  ctx.fillStyle = ground;
  ctx.fillRect(mx, my, mw, mh);
  // Forest and mountain washes, textured with pine marks and rock shading.
  ctx.fillStyle = 'rgba(46,92,58,0.42)';
  ctx.beginPath(); ctx.ellipse(px(1750), py(560), 640 * sx, 520 * sy, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(38,80,50,0.85)';
  for (let i = 0; i < 130; i++) {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 130);
    const tx = px(1750 + Math.cos(a) * r * 600), ty = py(560 + Math.sin(a) * r * 480);
    ctx.beginPath();
    ctx.moveTo(tx, ty - 7); ctx.lineTo(tx + 5, ty + 5); ctx.lineTo(tx - 5, ty + 5);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(125,127,140,0.72)';
  ctx.beginPath(); ctx.ellipse(px(3050), py(480), 620 * sx, 540 * sy, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(100,102,116,0.55)';
  for (let i = 0; i < 60; i++) {
    const a = i * 2.39996 + 1.2, r = Math.sqrt((i + 0.5) / 60);
    const tx = px(3050 + Math.cos(a) * r * 580), ty = py(480 + Math.sin(a) * r * 500);
    ctx.beginPath();
    ctx.moveTo(tx, ty - 6); ctx.lineTo(tx + 8, ty + 6); ctx.lineTo(tx - 8, ty + 6);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#f2f4f8';
  for (const [peakX, peakY, peakS] of [[2880, 330, 46], [3120, 260, 58], [3300, 430, 44], [2980, 520, 38]]) {
    ctx.beginPath();
    ctx.moveTo(px(peakX) - peakS * sx * 2.2, py(peakY) + peakS * sy * 2.2);
    ctx.lineTo(px(peakX), py(peakY) - peakS * sy * 2.2);
    ctx.lineTo(px(peakX) + peakS * sx * 2.2, py(peakY) + peakS * sy * 2.2);
    ctx.closePath(); ctx.fill();
  }
  // Lake and river.
  ctx.fillStyle = '#4b9dbc';
  ctx.beginPath(); ctx.ellipse(px(LAKE.x), py(LAKE.y), LAKE.rx * sx, LAKE.ry * sy, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4b9dbc';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  RIVER.forEach(([rx, ry], i) => (i === 0 ? ctx.moveTo(px(rx), py(ry)) : ctx.lineTo(px(rx), py(ry))));
  ctx.stroke();
  // Roads.
  ctx.strokeStyle = '#e8d5a8';
  ctx.lineWidth = 5;
  for (const [a, b] of ROAD_LANES) {
    ctx.beginPath();
    ctx.moveTo(px(ROAD_NODES[a][0]), py(ROAD_NODES[a][1]));
    ctx.lineTo(px(ROAD_NODES[b][0]), py(ROAD_NODES[b][1]));
    ctx.stroke();
  }
  // Delivery route.
  if (state.route.length > 1) {
    ctx.strokeStyle = '#c94f4f';
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 8]);
    ctx.lineDashOffset = -state.t * 30;
    ctx.beginPath();
    ctx.moveTo(px(state.player.x), py(state.player.y));
    for (const [rx, ry] of state.route) ctx.lineTo(px(rx), py(ry));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Shards still glowing out there.
  ctx.fillStyle = '#ffb347';
  for (const shard of state.shardList) {
    if (shard.taken) continue;
    ctx.beginPath(); ctx.arc(px(shard.x), py(shard.y), 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Landmark names, destination starred.
  ctx.save();
  ctx.textAlign = 'center';
  for (const lm of LANDMARKS) {
    const lx = px(lm.x), ly = py(lm.y);
    ctx.fillStyle = '#fff8e6';
    ctx.strokeStyle = '#8a5a24';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lx, ly, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = INK;
    ctx.shadowColor = 'rgba(250,241,220,0.9)';
    ctx.shadowBlur = 5;
    ctx.fillText(lm.name, lx, ly - 14);
    ctx.shadowBlur = 0;
    if (lm.id === state.destId) {
      ctx.fillStyle = '#c94f4f';
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.fillText('★', lx + 20, ly - 12);
    }
  }
  // Courier marker.
  const cx = px(state.player.x), cy = py(state.player.y);
  ctx.fillStyle = '#2e7d8c';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillStyle = '#1f5a6d';
  ctx.fillText('You, the courier', cx, cy + 28);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('Emberfall Vale', view.w / 2, y + 42);
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillStyle = '#8a5a24';
  ctx.fillText(state.delivery
    ? `Delivery ${state.questIndex + 1} of 6 · ${state.delivery.parcel} → ${state.destName} · M or Esc to close`
    : 'Every parcel delivered · M or Esc to close', view.w / 2, y + h - 22);
  ctx.restore();
  ctx.restore();
}

export function drawTitleScreen(ctx, view, t) {
  ctx.save();
  const shade = ctx.createLinearGradient(0, 0, 0, view.h);
  shade.addColorStop(0, 'rgba(24,32,44,0.42)');
  shade.addColorStop(0.55, 'rgba(24,32,44,0.08)');
  shade.addColorStop(1, 'rgba(24,32,44,0.55)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('A  L A N T E R N - L I T   O P E N   W O R L D', view.w / 2, view.h * 0.2);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#fdf6e0';
  ctx.font = '700 92px Georgia, serif';
  ctx.fillText('Emberfall Vale', view.w / 2, view.h * 0.2 + 96);
  ctx.shadowBlur = 8;
  ctx.font = 'italic 25px Georgia, serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('Six parcels. One valley. Home before dark.', view.w / 2, view.h * 0.2 + 142);
  ctx.shadowBlur = 0;
  // Play button, gently breathing.
  const bw = 280, bh = 64, bx = view.w / 2 - bw / 2, by = view.h * 0.66;
  const pulse = 1 + Math.sin(t * 2.6) * 0.02;
  ctx.save();
  ctx.translate(view.w / 2, by + bh / 2);
  ctx.scale(pulse, pulse);
  ctx.translate(-view.w / 2, -(by + bh / 2));
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  const btn = ctx.createLinearGradient(0, by, 0, by + bh);
  btn.addColorStop(0, '#e8a83c');
  btn.addColorStop(1, '#c9762c');
  ctx.fillStyle = btn;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 32); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#fff3cf';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(bx + 4, by + 4, bw - 8, bh - 8, 28); ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText('▶  Begin the round', view.w / 2, by + 42);
  ctx.restore();
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(253,246,224,0.95)';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 6;
  ctx.fillText('WASD / arrows to walk · Shift to sprint · E to take the cart · M for the valley map', view.w / 2, by + bh + 44);
  ctx.fillText('Cross meadow, pine forest, river bridge and mountain pass — on foot or by pony cart', view.w / 2, by + bh + 72);
  ctx.restore();
  return { bx, by, bw, bh };
}

export function drawPauseScreen(ctx, view) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,30,26,0.5)';
  ctx.fillRect(0, 0, view.w, view.h);
  panel(ctx, view.w / 2 - 240, view.h / 2 - 170, 480, 340, 22);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('Resting a moment', view.w / 2, view.h / 2 - 104);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#5a4a34';
  const lines = [
    'WASD / arrows — walk the valley',
    'Shift — sprint (watch your stamina)',
    'E — board or leave the lantern cart',
    'M — parchment map · P — pause',
    'Click — walk to a point',
    '',
    'Deliver all six parcels, gather ember',
    'shards off the road, and be home by dark.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, view.w / 2, view.h / 2 - 56 + i * 30));
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText('Press P to keep walking', view.w / 2, view.h / 2 + 140);
  ctx.restore();
}

export function drawCompleteScreen(ctx, view, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,30,44,0.45)';
  ctx.fillRect(0, 0, view.w, view.h);
  panel(ctx, view.w / 2 - 300, view.h / 2 - 230, 600, 460, 24);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('T H E   R O U N D   I S   D O N E', view.w / 2, view.h / 2 - 172);
  ctx.fillStyle = INK;
  ctx.font = '700 48px Georgia, serif';
  ctx.fillText('Home before dark', view.w / 2, view.h / 2 - 118);
  // Stars for shards and speed.
  const stars = state.stars;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < stars ? '#e8a83c' : 'rgba(138,106,72,0.3)';
    ctx.font = '54px system-ui, sans-serif';
    ctx.fillText('★', view.w / 2 + (i - 1) * 72, view.h / 2 - 48);
  }
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#5a4a34';
  const rows = [
    `Six parcels delivered across Emberfall Vale`,
    `Round time  ${state.elapsedText}`,
    `Ember shards gathered  ${state.shards} of 24`,
    `Embermarks earned  ${state.marks}`,
    `Distance travelled  ${state.distanceText}`,
  ];
  rows.forEach((row, i) => ctx.fillText(row, view.w / 2, view.h / 2 + 8 + i * 34));
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#8a5a24';
  ctx.fillText('“Supper is waiting, courier.” — Postmistress Wren', view.w / 2, view.h / 2 + 196);
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText('Press Enter to walk the valley again', view.w / 2, view.h / 2 + 226 - 34);
  ctx.restore();
}
