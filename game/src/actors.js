// The living valley: the lantern courier, the villagers who receive the
// parcels, the cart that crosses the world faster than feet, and the
// ember shards waiting off the road.

export function drawCourier(ctx, p, t, dusk) {
  const moving = p.speedNow > 12;
  const bob = moving ? Math.abs(Math.sin(p.walkPhase)) * 3.2 : Math.sin(t * 2) * 0.8;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = 'rgba(29,51,25,0.3)';
  ctx.beginPath(); ctx.ellipse(3, 3, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (dusk > 0.05) {
    const glow = ctx.createRadialGradient(0, -26, 4, 0, -26, 120);
    glow.addColorStop(0, `rgba(255,196,96,${0.42 * dusk})`);
    glow.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -26, 120, 0, Math.PI * 2); ctx.fill();
  }
  ctx.scale(p.facing, 1);
  // Legs mid-stride.
  const stride = moving ? Math.sin(p.walkPhase) * 9 : 0;
  ctx.strokeStyle = '#4a3a5e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -16); ctx.lineTo(-3 + stride, -1);
  ctx.moveTo(4, -16); ctx.lineTo(4 - stride, -1);
  ctx.stroke();
  ctx.fillStyle = '#3a2c1e';
  ctx.beginPath(); ctx.ellipse(-3 + stride + 3, -1, 6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4 - stride + 3, -1, 6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  // Teal courier cloak with a cream scarf that streams behind.
  const flutter = Math.sin(t * 6 + p.walkPhase) * 3;
  ctx.fillStyle = '#e8d8b0';
  ctx.beginPath();
  ctx.moveTo(-6, -46 - bob);
  ctx.quadraticCurveTo(-26, -40 - bob + flutter, -34, -28 - bob + flutter * 1.6);
  ctx.quadraticCurveTo(-20, -30 - bob, -8, -34 - bob);
  ctx.closePath(); ctx.fill();
  const cloak = ctx.createLinearGradient(0, -54, 0, -12);
  cloak.addColorStop(0, '#2e7d8c');
  cloak.addColorStop(1, '#1f5a6d');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-11, -14 - bob);
  ctx.quadraticCurveTo(-14, -42 - bob, -6, -52 - bob);
  ctx.lineTo(9, -52 - bob);
  ctx.quadraticCurveTo(15, -40 - bob, 12, -14 - bob);
  ctx.quadraticCurveTo(0, -9 - bob, -11, -14 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(-11, -26 - bob, 23, 4.5);
  // Parcel satchel on the back, wax seal showing.
  ctx.fillStyle = '#a86a3c';
  ctx.beginPath(); ctx.roundRect(-19, -48 - bob, 15, 19, 4); ctx.fill();
  ctx.strokeStyle = '#7d4a24'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-19, -40 - bob); ctx.lineTo(-4, -40 - bob); ctx.stroke();
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath(); ctx.arc(-11.5, -39 - bob, 3.4, 0, Math.PI * 2); ctx.fill();
  // Arm swinging, the other holding the lantern high.
  const swing = moving ? Math.sin(p.walkPhase) * 7 : Math.sin(t * 2) * 1.5;
  ctx.strokeStyle = '#256b7d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(6, -46 - bob); ctx.lineTo(12 + swing * 0.5, -28 - bob);
  ctx.stroke();
  ctx.strokeStyle = '#f0c8a0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-4, -46 - bob); ctx.lineTo(16, -40 - bob);
  ctx.stroke();
  // The lantern itself.
  ctx.save();
  ctx.translate(19, -38 - bob + Math.sin(t * 3.2) * 1.6);
  ctx.strokeStyle = '#3a2c1e'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-3, -6); ctx.quadraticCurveTo(0, -12, 4, -6); ctx.stroke();
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath(); ctx.roundRect(-6, -6, 13, 17, 5); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(0.5, 2.5, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(-7, -9, 15, 4);
  ctx.restore();
  // Head, hair, wide-brim courier hat.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(2, -60 - bob, 10.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5e3a24';
  ctx.beginPath(); ctx.arc(-1, -63 - bob, 9.5, Math.PI * 0.9, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath(); ctx.arc(7.5, -60 - bob, 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(232,125,140,0.55)';
  ctx.beginPath(); ctx.arc(8, -55 - bob, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c98a3d';
  ctx.beginPath(); ctx.ellipse(1, -68 - bob, 17, 5.5, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b5762f';
  ctx.beginPath(); ctx.ellipse(0, -72 - bob, 10, 7.5, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2e7d8c';
  ctx.fillRect(-10, -71 - bob, 20, 4);
  ctx.restore();
}

export function drawVillager(ctx, v, t, showName = true) {
  const bob = v.moving ? Math.abs(Math.sin(v.walkPhase)) * 2.6 : Math.sin(t * 1.8 + v.phase) * 0.7;
  ctx.save();
  ctx.translate(v.x, v.y);
  ctx.fillStyle = 'rgba(29,51,25,0.28)';
  ctx.beginPath(); ctx.ellipse(3, 3, 15, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(v.facing, 1);
  const stride = v.moving ? Math.sin(v.walkPhase) * 7.5 : 0;
  ctx.strokeStyle = '#4a4038';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -15); ctx.lineTo(-3 + stride, -1);
  ctx.moveTo(4, -15); ctx.lineTo(4 - stride, -1);
  ctx.stroke();
  ctx.fillStyle = v.coat;
  ctx.beginPath();
  ctx.moveTo(-11, -13 - bob);
  ctx.quadraticCurveTo(-13, -40 - bob, -5, -50 - bob);
  ctx.lineTo(8, -50 - bob);
  ctx.quadraticCurveTo(14, -38 - bob, 11, -13 - bob);
  ctx.quadraticCurveTo(0, -8 - bob, -11, -13 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(-11, -24 - bob, 22, 4);
  ctx.strokeStyle = v.coat;
  ctx.lineWidth = 6.5;
  const swing = v.moving ? Math.sin(v.walkPhase) * 6 : 0;
  ctx.beginPath();
  ctx.moveTo(5, -44 - bob); ctx.lineTo(11 + swing * 0.5, -27 - bob);
  ctx.moveTo(-4, -44 - bob); ctx.lineTo(-10 - swing * 0.5, -27 - bob);
  ctx.stroke();
  ctx.fillStyle = '#eec39c';
  ctx.beginPath(); ctx.arc(2, -58 - bob, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath(); ctx.arc(7, -58 - bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = v.hat;
  ctx.beginPath(); ctx.ellipse(1, -65 - bob, 15, 5, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -69 - bob, 9, 6.5, 0, Math.PI, 0); ctx.fill();
  ctx.restore();
  if (!showName) return;
  // Name plate, readable at a glance.
  ctx.save();
  ctx.font = '600 13px system-ui, sans-serif';
  const label = `${v.name} · ${v.role}`;
  const w = ctx.measureText(label).width + 16;
  ctx.fillStyle = 'rgba(24,32,28,0.62)';
  ctx.beginPath(); ctx.roundRect(v.x - w / 2, v.y - 96, w, 21, 10); ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.textAlign = 'center';
  ctx.fillText(label, v.x, v.y - 81.5);
  ctx.restore();
}

// The lantern cart: two big wheels, a striped canopy, parcels in the back
// and a lamp swinging at the front. The courier drives from the bench.
export function drawCart(ctx, cart, t, dusk, driver) {
  ctx.save();
  ctx.translate(cart.x, cart.y);
  ctx.fillStyle = 'rgba(29,51,25,0.3)';
  ctx.beginPath(); ctx.ellipse(4, 8, 74, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(cart.angle);
  if (dusk > 0.05) {
    const glow = ctx.createRadialGradient(66, -34, 4, 66, -34, 130);
    glow.addColorStop(0, `rgba(255,196,96,${0.45 * dusk})`);
    glow.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(66, -34, 130, 0, Math.PI * 2); ctx.fill();
  }
  // Shafts and the little pony who pulls it.
  drawPony(ctx, cart, t);
  // Wheels with spokes, turning with the road.
  for (const wy of [-30, 34]) {
    ctx.save();
    ctx.translate(-6, wy);
    ctx.fillStyle = '#5e3a24';
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8c5a3c';
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5e3a24';
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 6; i++) {
      const a = cart.wheel + (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Cart bed and rails.
  ctx.fillStyle = '#8c5a3c';
  ctx.beginPath(); ctx.roundRect(-58, -34, 108, 68, 10); ctx.fill();
  ctx.fillStyle = '#a87448';
  ctx.beginPath(); ctx.roundRect(-52, -28, 96, 56, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,32,0.6)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-52, -14 + i * 15); ctx.lineTo(44, -14 + i * 15); ctx.stroke();
  }
  // Parcels and a barrel riding in the back.
  ctx.fillStyle = '#c9a468';
  ctx.fillRect(-48, -22, 30, 24);
  ctx.fillRect(-42, 4, 24, 20);
  ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 2.5;
  ctx.strokeRect(-48, -22, 30, 24);
  ctx.strokeRect(-42, 4, 24, 20);
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath(); ctx.arc(-33, -10, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d4a34';
  ctx.beginPath(); ctx.ellipse(-8, 14, 12, 15, 0, 0, Math.PI * 2); ctx.fill();
  // Striped canopy over the bench.
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#f6ecd8' : '#2e7d8c';
    ctx.beginPath();
    ctx.moveTo(2 + i * 10, -40);
    ctx.lineTo(12 + i * 10, -40);
    ctx.lineTo(16 + i * 10, 40);
    ctx.lineTo(6 + i * 10, 40);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(60,40,24,0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(2, -40, 54, 80, 12); ctx.stroke();
  // Driver on the bench, reins in hand.
  if (driver) {
    ctx.save();
    ctx.translate(34, 0);
    ctx.fillStyle = '#1f5a6d';
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f0c8a0';
    ctx.beginPath(); ctx.arc(3, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c98a3d';
    ctx.beginPath(); ctx.ellipse(2, 0, 15, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b5762f';
    ctx.beginPath(); ctx.arc(1, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(74,56,40,0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(10, -12); ctx.quadraticCurveTo(48, -16, 84, -10);
    ctx.moveTo(10, 12); ctx.quadraticCurveTo(48, 16, 84, 10);
    ctx.stroke();
    ctx.restore();
  }
  // Front lamp on its swinging arm.
  const sway = Math.sin(t * 3.4) * 3;
  ctx.strokeStyle = '#4a3828';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(50, -34); ctx.lineTo(66, -40); ctx.stroke();
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath(); ctx.roundRect(60, -38 + sway * 0.4, 14, 18, 5); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(67, -29 + sway * 0.4, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPony(ctx, cart, t) {
  const trot = Math.abs(cart.speedNow) > 20 ? Math.sin(cart.wheel * 2.2) : 0;
  ctx.save();
  ctx.translate(112, 0);
  ctx.strokeStyle = '#6d4a2c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-58, -22); ctx.lineTo(-18, -12);
  ctx.moveTo(-58, 22); ctx.lineTo(-18, 12);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = '#7d5a40';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (const [lx, ly, ph] of [[-16, -13, 0], [-16, 13, Math.PI], [20, -13, Math.PI], [20, 13, 0]]) {
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + Math.sin(cart.wheel * 2.2 + ph) * 9, ly + (ly < 0 ? -7 : 7));
    ctx.stroke();
  }
  // Body, mane, tail.
  const body = ctx.createLinearGradient(0, -24, 0, 24);
  body.addColorStop(0, '#a87a52');
  body.addColorStop(1, '#8c623e');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(2, 0, 38, 23, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e6c8';
  ctx.beginPath(); ctx.ellipse(-4, 6, 20, 12, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5e3a24';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.quadraticCurveTo(-52, 6 + trot * 4, -48, 22);
  ctx.stroke();
  // Head with ears and a kind eye.
  ctx.save();
  ctx.translate(40, -2 + trot * 1.6);
  ctx.rotate(0.25);
  ctx.fillStyle = '#a87a52';
  ctx.beginPath(); ctx.ellipse(8, 0, 21, 12.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a468';
  ctx.beginPath(); ctx.ellipse(24, 2, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5e3a24';
  ctx.beginPath();
  ctx.moveTo(-8, -10); ctx.lineTo(-4, -22); ctx.lineTo(2, -11);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, -11); ctx.lineTo(8, -22); ctx.lineTo(12, -10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath(); ctx.arc(6, -4, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath(); ctx.arc(14, 6, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Mane along the neck.
  ctx.fillStyle = '#5e3a24';
  ctx.beginPath();
  ctx.moveTo(16, -20);
  ctx.quadraticCurveTo(38, -22, 44, -10);
  ctx.quadraticCurveTo(30, -12, 22, -6);
  ctx.quadraticCurveTo(14, -12, 16, -20);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// An ember shard: a warm crystal that pulses and throws sparks.
export function drawShard(ctx, shard, t) {
  const pulse = 0.8 + Math.sin(t * 3 + shard.phase) * 0.25;
  ctx.save();
  ctx.translate(shard.x, shard.y + Math.sin(t * 2 + shard.phase) * 4);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
  glow.addColorStop(0, 'rgba(255,170,70,0.55)');
  glow.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(0, -17); ctx.lineTo(10, -3); ctx.lineTo(5, 15); ctx.lineTo(-5, 15); ctx.lineTo(-10, -3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe3a8';
  ctx.beginPath();
  ctx.moveTo(0, -17); ctx.lineTo(10, -3); ctx.lineTo(0, 2);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Destination beacon: a ring of light and a bobbing parcel marker.
export function drawBeacon(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const ring = 54 + Math.sin(t * 2.6) * 8;
  ctx.strokeStyle = 'rgba(255,205,100,0.9)';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  ctx.lineDashOffset = -t * 36;
  ctx.beginPath(); ctx.ellipse(0, 6, ring, ring * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  const bobY = -118 + Math.sin(t * 2.6) * 9;
  const glow = ctx.createRadialGradient(0, bobY, 2, 0, bobY, 52);
  glow.addColorStop(0, 'rgba(255,205,100,0.5)');
  glow.addColorStop(1, 'rgba(255,205,100,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, bobY, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a468';
  ctx.beginPath(); ctx.roundRect(-17, bobY - 14, 34, 28, 5); ctx.fill();
  ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-17, bobY); ctx.lineTo(17, bobY);
  ctx.moveTo(0, bobY - 14); ctx.lineTo(0, bobY + 14);
  ctx.stroke();
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath(); ctx.arc(0, bobY, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.moveTo(-8, bobY + 30); ctx.lineTo(8, bobY + 30); ctx.lineTo(0, bobY + 44);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
