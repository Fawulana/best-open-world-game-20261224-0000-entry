// Emberfall Vale: the valley itself — biomes, landmarks, roads, the
// delivery route and every prop scattered through the world. All layout
// is seeded, so the valley is the same on every visit.

export const WORLD = { w: 3600, h: 2400 };

export function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LANDMARKS = [
  { id: 'post', name: 'Emberpost', kind: 'post', x: 900, y: 1500, blurb: 'The valley post house' },
  { id: 'market', name: 'Lanternwick Market', kind: 'market', x: 1065, y: 1410, blurb: 'Stalls, cider and gossip' },
  { id: 'windmill', name: 'Barleycorn Windmill', kind: 'windmill', x: 620, y: 520, blurb: 'Miller Fenna grinds at dawn' },
  { id: 'stones', name: 'Whisper Stones', kind: 'stones', x: 430, y: 1020, blurb: 'Older than the valley road' },
  { id: 'bridge', name: 'Trollfree Bridge', kind: 'bridge', x: 2130, y: 1180, blurb: 'No trolls. The sign insists.' },
  { id: 'shrine', name: 'Summit Shrine', kind: 'shrine', x: 3050, y: 620, blurb: 'Bells for the mountain wind' },
  { id: 'lighthouse', name: 'Mothlight Lighthouse', kind: 'lighthouse', x: 2385, y: 1975, blurb: 'Keeper Odile tends the lamp' },
  { id: 'dock', name: 'Firefly Dock', kind: 'dock', x: 3310, y: 2030, blurb: 'Boats for the far shore' },
  { id: 'falls', name: 'Silverthread Falls', kind: 'falls', x: 2330, y: 330, blurb: 'Where the river is born' },
];

export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);

// The road network: named nodes and the lanes between them. Quest routes
// are stitched from these lanes, so the dotted line always follows a road.
export const ROAD_NODES = {
  post: [900, 1500], market: [1065, 1410], laneNorth: [790, 1040],
  windmill: [620, 520], stones: [430, 1020], meadowGate: [1500, 1330],
  bridgeWest: [1860, 1245], bridge: [2130, 1180], bridgeEast: [2400, 1120],
  foothill: [2620, 930], shrine: [3050, 620], fallsPath: [2400, 640],
  lakeRoad: [2290, 1620], lighthouse: [2385, 1975], southShore: [2720, 2290],
  dockRoad: [3120, 2310], dock: [3310, 2030], fields: [620, 1960],
  flowerField: [1520, 1790], southLane: [1850, 1960],
};

export const ROAD_LANES = [
  ['post', 'market'], ['post', 'laneNorth'], ['laneNorth', 'windmill'],
  ['laneNorth', 'stones'], ['market', 'meadowGate'], ['meadowGate', 'bridgeWest'],
  ['bridgeWest', 'bridge'], ['bridge', 'bridgeEast'], ['bridgeEast', 'foothill'],
  ['foothill', 'shrine'], ['bridgeEast', 'fallsPath'], ['bridgeWest', 'lakeRoad'],
  ['lakeRoad', 'lighthouse'], ['lighthouse', 'southShore'], ['southShore', 'dockRoad'],
  ['dockRoad', 'dock'], ['post', 'fields'], ['fields', 'flowerField'],
  ['flowerField', 'southLane'], ['southLane', 'lighthouse'],
  ['meadowGate', 'flowerField'],
];

// One delivery chain across the whole valley: village, hill, mountain,
// lake shore, dock, market, home. Each leg lists its road nodes.
export const DELIVERIES = [
  { to: 'windmill', parcel: 'A sack of winter barley seed', from: 'Postmistress Wren',
    note: 'Fenna needs it before the first frost.', reward: 12,
    route: ['post', 'laneNorth', 'windmill'] },
  { to: 'shrine', parcel: 'A box of brass wind-bells', from: 'Miller Fenna',
    note: 'Hang them where the mountain can hear.', reward: 20,
    route: ['windmill', 'laneNorth', 'post', 'market', 'meadowGate', 'bridgeWest',
      'bridge', 'bridgeEast', 'foothill', 'shrine'] },
  { to: 'lighthouse', parcel: 'A crate of lamp oil and moths', from: 'Shrinekeeper Ivo',
    note: 'Odile says the moths are the important part.', reward: 18,
    route: ['shrine', 'foothill', 'bridgeEast', 'bridge', 'bridgeWest', 'lakeRoad', 'lighthouse'] },
  { to: 'dock', parcel: 'A letter sealed with blue wax', from: 'Keeper Odile',
    note: 'For the ferryman. Do not let it get wet.', reward: 14,
    route: ['lighthouse', 'southShore', 'dockRoad', 'dock'] },
  { to: 'market', parcel: 'A basket of lake plums', from: 'Ferryman Cobb',
    note: 'Straight to the market, before they soften.', reward: 16,
    route: ['dock', 'dockRoad', 'southShore', 'lighthouse', 'southLane', 'flowerField',
      'meadowGate', 'market'] },
  { to: 'post', parcel: 'The valley ledger, balanced at last', from: 'Marketmaster Pell',
    note: 'Bring it home, courier. Supper is waiting.', reward: 10,
    route: ['market', 'post'] },
];

// The river runs from the falls, under the bridge, into the lake.
export const RIVER = [
  [2330, 300], [2240, 560], [2080, 820], [2030, 1040], [2130, 1180],
  [2280, 1400], [2440, 1620], [2620, 1800], [2820, 1900],
];
export const LAKE = { x: 2980, y: 1920, rx: 540, ry: 330 };

export const BIOMES = [
  { name: 'Lanternwick Village', x: 900, y: 1500, r: 430 },
  { name: 'Barleycorn Hill', x: 620, y: 520, r: 420 },
  { name: 'Pinewhisper Forest', x: 1750, y: 560, r: 620 },
  { name: 'The Grey Teeth', x: 3050, y: 480, r: 640 },
  { name: 'Ember Meadow', x: 1550, y: 1800, r: 560 },
  { name: 'Mothlight Lake', x: 2980, y: 1920, r: 620 },
  { name: 'Whisper Stones', x: 430, y: 1020, r: 330 },
];

export function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx, cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

export function distToPolyline(px, py, line) {
  let best = Infinity;
  for (let i = 0; i + 1 < line.length; i++) {
    best = Math.min(best, distToSegment(px, py, line[i][0], line[i][1], line[i + 1][0], line[i + 1][1]));
  }
  return best;
}

export const roadLines = () => ROAD_LANES.map(([a, b]) => [ROAD_NODES[a], ROAD_NODES[b]]);
export const routePoints = (route) => route.map((id) => ROAD_NODES[id]);

export function inWater(x, y) {
  const ex = (x - LAKE.x) / LAKE.rx, ey = (y - LAKE.y) / LAKE.ry;
  if (ex * ex + ey * ey < 1) return true;
  return distToPolyline(x, y, RIVER) < 52;
}

export function onBridge(x, y) {
  return Math.abs(x - 2130) < 150 && Math.abs(y - 1180) < 46;
}

export function nearRoad(x, y, pad = 44) {
  return roadLines().some((line) => distToPolyline(x, y, line) < pad);
}

export function biomeAt(x, y) {
  let best = null, bestD = Infinity;
  for (const b of BIOMES) {
    const d = Math.hypot(x - b.x, y - b.y) - b.r;
    if (d < bestD) { bestD = d; best = b; }
  }
  return bestD < 120 ? best.name : 'Emberfall Vale';
}

// ---- prop scattering -------------------------------------------------
const HOUSE_SPOTS = [
  [760, 1380, 0], [1040, 1300, 1], [1180, 1520, 2], [720, 1620, 3],
  [980, 1680, 1], [820, 1260, 2], [1240, 1360, 0], [640, 1480, 1],
  [1120, 1660, 3], [700, 1760, 2], [1290, 1600, 1], [560, 1330, 0],
];
const ROOFS = ['#b5523c', '#8c5a8e', '#3f7d8c', '#c98a3d'];

export function buildProps() {
  const rng = mulberry(20261224);
  const props = [];
  const clear = (x, y, pad = 60) =>
    !inWater(x, y) && !nearRoad(x, y, pad) &&
    LANDMARKS.every((l) => Math.hypot(x - l.x, y - l.y) > 178) &&
    Math.hypot(x - 900, y - 1500) > 210;

  for (const [x, y, roof] of HOUSE_SPOTS) {
    props.push({ kind: 'house', x, y, roof: ROOFS[roof], s: 0.9 + rng() * 0.35, seed: rng() });
  }
  // Pine forest and mountain foothills.
  for (let i = 0; i < 900; i++) {
    const x = 1050 + rng() * 2450, y = 60 + rng() * 1050;
    const forest = Math.hypot(x - 1750, y - 560) < 680;
    const foothill = Math.hypot(x - 3000, y - 520) < 700 && y > 380;
    if ((forest || foothill) && clear(x, y, 52)) {
      props.push({ kind: 'pine', x, y, s: 0.75 + rng() * 0.8, seed: rng() });
    }
  }
  // Round orchard and meadow trees.
  for (let i = 0; i < 420; i++) {
    const x = 80 + rng() * 3440, y = 120 + rng() * 2160;
    if (clear(x, y, 56) && Math.hypot(x - 3050, y - 480) > 560) {
      props.push({ kind: rng() < 0.22 ? 'blossom' : 'tree', x, y, s: 0.7 + rng() * 0.75, seed: rng() });
    }
  }
  // Rocks in the high country, boulders by the shore.
  for (let i = 0; i < 260; i++) {
    const x = 2300 + rng() * 1250, y = 40 + rng() * 900;
    if (!inWater(x, y) && !nearRoad(x, y, 40)) {
      props.push({ kind: 'rock', x, y, s: 0.6 + rng() * 1.5, seed: rng() });
    }
  }
  // Flower drifts and grass tufts everywhere the ground is soft.
  for (let i = 0; i < 700; i++) {
    const x = 60 + rng() * 3480, y = 60 + rng() * 2280;
    if (!inWater(x, y) && Math.hypot(x - 3050, y - 480) > 520) {
      props.push({ kind: rng() < 0.45 ? 'flowers' : 'tuft', x, y, s: 0.7 + rng() * 0.9, seed: rng() });
    }
  }
  // Lantern posts along every lane: the valley lights its own roads.
  for (const [a, b] of ROAD_LANES) {
    const [ax, ay] = ROAD_NODES[a], [bx, by] = ROAD_NODES[b];
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.floor(len / 300);
    for (let i = 1; i <= steps; i++) {
      const t = i / (steps + 1);
      const side = i % 2 === 0 ? 1 : -1;
      const nx = (-(by - ay) / len) * 40 * side, ny = ((bx - ax) / len) * 40 * side;
      const x = ax + (bx - ax) * t + nx, y = ay + (by - ay) * t + ny;
      if (!inWater(x, y)) props.push({ kind: 'lantern', x, y, s: 1, seed: rng() });
    }
  }
  // Market stalls around the square.
  const stallCols = ['#c94f4f', '#3f7d8c', '#e0a83c', '#7d5ba6', '#4f9d69'];
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.4;
    props.push({ kind: 'stall', x: 1065 + Math.cos(ang) * 105, y: 1410 + Math.sin(ang) * 88,
      roof: stallCols[i], s: 1, seed: rng() });
  }
  props.sort((p, q) => p.y - q.y);
  return props;
}

// Ember shards: glowing collectibles tucked off the beaten path.
export function buildShards() {
  const rng = mulberry(777);
  const shards = [];
  let guard = 0;
  while (shards.length < 24 && guard++ < 4000) {
    const x = 140 + rng() * 3320, y = 140 + rng() * 2120;
    if (inWater(x, y) || nearRoad(x, y, 70)) continue;
    if (shards.some((s) => Math.hypot(s.x - x, s.y - y) < 260)) continue;
    shards.push({ x, y, taken: false, phase: rng() * Math.PI * 2 });
  }
  return shards;
}

export const VILLAGERS = [
  { name: 'Wren', role: 'Postmistress', home: [905, 1460], coat: '#7d3c5e', hat: '#e8d8b0' },
  { name: 'Pell', role: 'Marketmaster', home: [1040, 1455], coat: '#3f6d8c', hat: '#c94f4f' },
  { name: 'Fenna', role: 'Miller', home: [655, 575], coat: '#a86a2c', hat: '#f2e6c8' },
  { name: 'Ivo', role: 'Shrinekeeper', home: [3015, 665], coat: '#5e7d4f', hat: '#d8d8d8' },
  { name: 'Odile', role: 'Lighthouse keeper', home: [2425, 2025], coat: '#2c4a7d', hat: '#e8b13c' },
  { name: 'Cobb', role: 'Ferryman', home: [3275, 2075], coat: '#6d4a2c', hat: '#8c8c8c' },
  { name: 'Tamsin', role: 'Goatherd', home: [1500, 1400], coat: '#9d4f69', hat: '#f2e6c8' },
  { name: 'Bram', role: 'Cartwright', home: [845, 1585], coat: '#4f5e3c', hat: '#6d4a2c' },
];
