import {
  addPad,
  avenues,
  bridgeClearance,
  ground,
  nearestRoad,
  pads,
  ravineMask,
  road,
  ROAD_HALF,
  ROAD_SAMPLES,
  SIDEWALK,
} from './layout';

// Deterministic randomness so the city is identical on every visit.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(416);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (a, b) => a + rand() * (b - a);

// ---------------------------------------------------------------------------
// Landmark sites. Registering a pad levels the ground for it.
// ---------------------------------------------------------------------------
export const SITES = {
  legislature: { x: -16, z: 0.2 },
  campus: { x: 14, z: 0.5 },
  mars: { x: -4, z: -15.5 },
  financial: { x: 30, z: -17 },
  cityHall: { x: 13, z: -40 },
  cnTower: { x: -41, z: -43 },
  dome: { x: -55, z: -35 },
  overlook: { x: -30, z: -37.6 },
};

SITES.legislature.y = addPad({ x: -16, z: 1.6, w: 28, d: 11.5, margin: 3.5 });
SITES.campus.y = addPad({ x: 14, z: 1.4, w: 20, d: 10.5, margin: 3 });
SITES.mars.y = addPad({ x: -4, z: -15.2, w: 15, d: 9, margin: 3 });
SITES.financial.y = addPad({ x: 31, z: -17, w: 11, d: 9, margin: 3 });
SITES.cityHall.y = addPad({ x: 13, z: -36.5, w: 19.5, d: 19, margin: 3 });
SITES.overlook.y = addPad({ x: -30, z: -37.6, r: 5.2, margin: 3, y: road.pts[ROAD_SAMPLES].y });
SITES.cnTower.y = addPad({ x: -41, z: -43, r: 4.6, margin: 4 });
SITES.dome.y = addPad({ x: -55, z: -35, r: 7.8, margin: 4 });

// Areas kept free of generated buildings: [x, z, halfW, halfD]
const reserved = [
  [-16, 1.6, 15, 6.5], // Queen's Park
  [-16, -4, 11, 3], // park behind the Legislature
  [14, 1.4, 11, 6], // campus
  [-4, -15.2, 8, 5], // MaRS
  [31, -17, 6, 5],
  [13, -37, 10.5, 10.5], // Nathan Phillips Square
];
const parks = [
  { x: -38, z: -47, r: 17 }, // summit park around the CN Tower
  { x: -55, z: -35, r: 9 },
];

// ---------------------------------------------------------------------------
// Facade boxes: every building box in the city, grouped by material.
// ---------------------------------------------------------------------------
export const boxes = []; // { mat, x, y, z, w, h, d, rot, color }
export const roofs = []; // { type: 'hip'|'gable'|'pyramid', x, y, z, w, h, d, rot }
export const rooftops = []; // small mechanical boxes on flat roofs
const footprints = []; // [x, z, halfW, halfD] for overlap checks

function box(mat, x, z, w, d, h, opts = {}) {
  const y = opts.y ?? Math.min(ground(x - w / 2, z - d / 2), ground(x + w / 2, z + d / 2), ground(x, z)) - 0.35;
  const top = opts.y != null ? y + h : (opts.base ?? ground(x, z)) + h;
  boxes.push({ mat, x, y, z, w, h: top - y, d, rot: opts.rot || 0, color: opts.color });
  footprints.push([x, z, w / 2 + 0.2, d / 2 + 0.2]);
  return top;
}

// --- Queen's Park: the Ontario Legislative Building ----------------------
{
  const { x, y } = SITES.legislature;
  const z = -1;
  const L = 'legis';
  const t1 = box(L, x, z, 7.6, 4.6, 3.9, { y });
  roofs.push({ type: 'hip', x, y: t1, z, w: 7.6, h: 1.7, d: 4.6 });
  const tp = box(L, x, z + 2.8, 3.4, 1.4, 2.7, { y });
  roofs.push({ type: 'gable', x, y: tp, z: z + 2.8, w: 3.4, h: 0.8, d: 1.4, rot: Math.PI / 2 });
  for (const s of [-1, 1]) {
    const tt = box(L, x + s * 3.3, z + 1.9, 1.5, 1.5, 5.8, { y });
    roofs.push({ type: 'pyramid', x: x + s * 3.3, y: tt, z: z + 1.9, w: 1.6, h: 2.4, d: 1.6 });
    const tw = box(L, x + s * 7.6, z + 0.3, 7.6, 3.8, 3.2, { y });
    roofs.push({ type: 'hip', x: x + s * 7.6, y: tw, z: z + 0.3, w: 7.6, h: 1.1, d: 3.8 });
    const tpv = box(L, x + s * 12, z + 0.3, 2.8, 5.4, 3.7, { y });
    roofs.push({ type: 'pyramid', x: x + s * 12, y: tpv, z: z + 0.3, w: 2.8, h: 1.5, d: 5.4 });
  }
}

// --- University district: collegiate gothic halls and a modern library ---
{
  const { x, y } = SITES.campus;
  const t = box('stone', x, -2, 10, 3.4, 3.4, { y });
  roofs.push({ type: 'gable', x, y: t, z: -2, w: 10, h: 1.5, d: 3.4 });
  const tw = box('stone', x, -0.1, 1.9, 1.9, 7.6, { y });
  box('stone', x, -0.1, 2.25, 2.25, 0.5, { y: tw - 0.5 });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    box('stone', x + dx * 1.0, -0.1 + dz * 1.0, 0.32, 0.32, 0.6, { y: tw });
  }
  const tb = box('stone', 8.8, 2.4, 3.2, 6.2, 3.0, { y });
  roofs.push({ type: 'gable', x: 8.8, y: tb, z: 2.4, w: 3.2, h: 1.3, d: 6.2, rot: Math.PI / 2 });
  box('concrete', 20.3, -0.6, 3.8, 4.6, 5.6, { y });
}

// --- Innovation district: heritage base with a glass tower behind ---------
{
  const { x, y } = SITES.mars;
  box('stone', x, -13.2, 11, 3.2, 2.8, { y });
  box('stone', x, -11.4, 2.6, 0.8, 2.4, { y });
  box('glass', x, -16.6, 7.2, 4.2, 13.5, { y });
  box('concrete', x - 11.5, -15.5, 4.6, 5.2, 7.2);
  box('glass', x + 10.2, -16.2, 3.6, 4.6, 8.4);
}

// --- Financial district ---------------------------------------------------
{
  const { y } = SITES.financial;
  box('dark', 29.6, -16.8, 4.2, 4.2, 13.2, { y });
  box('dark', 34.4, -19.6, 3.4, 5.2, 10.4, { y });
  box('dark', 30, -12.9, 4.2, 2.4, 1.6, { y });
  box('gold', 50.5, -13.5, 3.6, 6.2, 12.5, { rot: 0.5 });
  box('gold', 53.8, -18.2, 3.6, 5.2, 10.2, { rot: -0.45 });
  box('white', 55.5, -27, 5.4, 5.4, 24);
  box('glass', 31.5, -34.5, 5.2, 5.2, 19.5);
  box('glass', 40.5, -32, 4.2, 4.6, 16);
  box('dark', 47.5, -39, 5, 4.2, 21);
  box('glass', 36, -44.5, 6, 4.2, 15);
  box('concrete', 51, -47, 5, 5, 17);
}

// --- Nathan Phillips Square: podium under the council chamber -------------
{
  const { x, y } = SITES.cityHall;
  box('concrete', x, -40, 13, 6, 1.1, { y });
}

// ---------------------------------------------------------------------------
// Generated city fabric
// ---------------------------------------------------------------------------
const MATS = {
  brick: { floor: 0.62, colors: ['#8E5B4A', '#9C6B55', '#7E5546', '#A77B62', '#8A6150'] },
  stone: { floor: 0.62, colors: ['#C4B49B', '#D3C8B4', '#BFB09A', '#DCD3C2'] },
  concrete: { floor: 0.56, colors: ['#A7B0B5', '#B9C0C3', '#9AA3A8', '#C4C8C6'] },
  glass: { floor: 0.5 },
  dark: { floor: 0.5 },
  white: { floor: 0.5 },
};

function blocked(x, z, hw, hd) {
  if (x < -64 || x > 64 || z < -58 || z > 26.5) return true;
  if (z + hd > 25.5 && z > 20) return true; // keep the waterfront road clear
  const r = Math.max(hw, hd);
  const n = nearestRoad(x, z);
  if (n && n.dist < ROAD_HALF + SIDEWALK + 0.8 + r) return true;
  for (const a of avenues) {
    if (Math.abs(x - a.x) < a.width / 2 + 0.9 + hw && z < a.z0 + 1 && z > a.z1 - 1 - hd) return true;
  }
  for (const [cx, cz] of [[0, 0], [-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) {
    if (ravineMask(x + cx, z + cz) > 0.18) return true;
  }
  for (const [rx, rz, rw, rd] of reserved) {
    if (Math.abs(x - rx) < rw + hw && Math.abs(z - rz) < rd + hd) return true;
  }
  for (const p of parks) if (Math.hypot(x - p.x, z - p.z) < p.r + r) return true;
  for (const p of pads) {
    if (p.r && Math.hypot(x - p.x, z - p.z) < p.r + r + 1) return true;
  }
  for (const [fx, fz, fw, fd] of footprints) {
    if (Math.abs(x - fx) < fw + hw + 0.6 && Math.abs(z - fz) < fd + hd + 0.6) return true;
  }
  return false;
}

// Choose a building type and height for a lot from where it sits in the city.
function zoneFor(x, z) {
  if (x > 44 && z < 0 && z > -50) return { mats: ['glass', 'dark', 'concrete'], h: [10, 20] };
  if (x < -50) return { mats: ['brick', 'brick', 'stone'], h: [2, 4] };
  if (z > 13) return { mats: ['glass', 'brick', 'brick', 'stone', 'concrete'], h: [2.5, 8] };
  if (z > -2) return { mats: ['brick', 'stone', 'brick', 'concrete'], h: [2.2, 5] };
  if (z > -24) {
    if (x > 18) return { mats: ['glass', 'dark', 'concrete'], h: [6, 12] };
    return { mats: ['concrete', 'stone', 'brick', 'glass'], h: [3, 8] };
  }
  if (x > 22) return { mats: ['glass', 'dark', 'white', 'concrete'], h: [11, 20] };
  return { mats: ['concrete', 'glass', 'stone'], h: [5, 11] };
}

const STEP = 5.4;
for (let gx = -64; gx <= 64; gx += STEP) {
  for (let gz = -58; gz <= 26; gz += STEP) {
    const x = gx + between(-0.7, 0.7);
    const z = gz + between(-0.7, 0.7);
    const zone = zoneFor(x, z);
    const tall = zone.h[1] > 12;
    const w = tall ? between(3.4, 4.8) : between(2.4, 3.9);
    const d = tall ? between(3.4, 4.8) : between(2.4, 3.9);
    if (blocked(x, z, w / 2, d / 2)) continue;
    if (rand() < 0.12) continue; // the odd empty lot keeps the fabric loose

    let h = between(zone.h[0], zone.h[1]);
    // Downhill of a road (between it and the camera), keep buildings low.
    const n = nearestRoad(x, z, 3);
    if (n && z > n.point.z && n.dist < 9.5) h = Math.min(h, between(2, 3.2));
    const mat = pick(zone.mats);
    const m = MATS[mat];
    h = Math.max(m.floor * 3, Math.round(h / m.floor) * m.floor + 0.25);
    const color = m.colors ? pick(m.colors) : undefined;
    const top = box(mat, x, z, w, d, h, { color });
    if (h > 3.5 && rand() < 0.75) {
      rooftops.push({ x: x + between(-w, w) * 0.15, y: top, z: z + between(-d, d) * 0.15, w: w * between(0.25, 0.4), h: between(0.3, 0.6), d: d * between(0.25, 0.4) });
    }
  }
}

// ---------------------------------------------------------------------------
// Trees
// ---------------------------------------------------------------------------
export const trees = []; // { x, y, z, s, c }
const leafColors = ['#4E6B4A', '#5B7653', '#3F5A45', '#55704C', '#47634A', '#61794F'];

function treeFree(x, z, clearRoad = true) {
  for (const [fx, fz, fw, fd] of footprints) {
    if (Math.abs(x - fx) < fw + 0.9 && Math.abs(z - fz) < fd + 0.9) return false;
  }
  if (clearRoad) {
    const n = nearestRoad(x, z);
    if (n && n.dist < ROAD_HALF + SIDEWALK + 0.2) return false;
  }
  for (const a of avenues) {
    if (Math.abs(x - a.x) < a.width / 2 + 0.3 && z < a.z0 && z > a.z1) return a.median && Math.abs(x - a.x) < 0.3;
  }
  return z < 33;
}

function addTree(x, z, s = between(0.8, 1.25)) {
  trees.push({ x, y: ground(x, z), z, s, c: pick(leafColors) });
}

// Street trees along the sidewalks (skipping bridges).
for (let i = 40; i < ROAD_SAMPLES - 20; i += 30) {
  if (bridgeClearance(i) > 1.2) continue;
  const p = road.pts[i];
  const r = road.rights[i];
  for (const side of [-1, 1]) {
    if (rand() < 0.25) continue;
    const off = side * (ROAD_HALF + SIDEWALK - 0.4);
    const x = p.x + r.x * off;
    const z = p.z + r.z * off;
    if (treeFree(x, z, false)) addTree(x, z, between(0.75, 1.0));
  }
}

// Avenue median (University Ave).
for (let z = 26; z > 8; z -= 3.2) addTree(-16, z, 0.8);

// Waterfront promenade.
for (let x = -40; x < 36; x += between(3.5, 5.5)) addTree(x, between(31.6, 32.4), between(0.9, 1.2));

// Queen's Park lawn and the park behind the Legislature.
for (let i = 0; i < 26; i++) {
  const x = -16 + between(-14, 14);
  const z = between(-6.5, 7.5);
  if (Math.abs(x + 16) < 8.5 && z > -3.5 && z < 7.6) continue;
  if (treeFree(x, z)) addTree(x, z);
}

// Campus quad.
for (const [x, z] of [[11, 5.4], [17, 5.6], [13.8, 6.4], [21.5, 4.2], [7, 6.5]]) if (treeFree(x, z)) addTree(x, z, 1.05);

// Ravine: dense woodland on the slopes.
for (let i = 0; i < 260; i++) {
  const x = between(-56, -34);
  const z = between(-22, 31);
  const m = ravineMask(x, z);
  if (m < 0.2 || m > 0.97) continue;
  if (treeFree(x, z)) addTree(x, z, between(0.9, 1.45));
}

// Summit park around the CN Tower, and the far edges of the hill.
for (let i = 0; i < 160; i++) {
  const p = parks[0];
  const a = rand() * Math.PI * 2;
  const r = Math.sqrt(rand()) * p.r;
  const x = p.x + Math.cos(a) * r;
  const z = p.z + Math.sin(a) * r;
  if (Math.hypot(x - SITES.cnTower.x, z - SITES.cnTower.z) < 6.5) continue;
  if (Math.hypot(x - SITES.overlook.x, z - SITES.overlook.z) < 7.5) continue;
  if (Math.hypot(x - SITES.dome.x, z - SITES.dome.z) < 9.5) continue;
  if (treeFree(x, z)) addTree(x, z, between(0.9, 1.4));
}
for (let i = 0; i < 220; i++) {
  const x = between(-70, 70);
  const z = between(-64, -50);
  if (treeFree(x, z)) addTree(x, z, between(1, 1.5));
}
// Scattered trees in the gaps of the city fabric.
for (let i = 0; i < 180; i++) {
  const x = between(-62, 62);
  const z = between(-48, 24);
  if (ravineMask(x, z) > 0.1) continue;
  if (treeFree(x, z)) addTree(x, z, between(0.7, 1.1));
}

// ---------------------------------------------------------------------------
// Street lights along the road, alternating sides.
// ---------------------------------------------------------------------------
export const lights = []; // { i (road sample), side }
{
  let side = 1;
  for (let i = 25; i < ROAD_SAMPLES - 10; i += 52) {
    lights.push({ i, side });
    side = -side;
  }
}

// Toronto Islands, out in the lake.
export const islands = [
  { x: -46, z: 92, rx: 26, rz: 7 },
  { x: -8, z: 98, rx: 20, rz: 6 },
  { x: 24, z: 90, rx: 14, rz: 5 },
];
for (const isl of islands) {
  for (let i = 0; i < 40; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 0.75;
    trees.push({
      x: isl.x + Math.cos(a) * r * isl.rx,
      y: -0.9 + 0.75 * Math.sqrt(1 - r * r),
      z: isl.z + Math.sin(a) * r * isl.rz,
      s: between(0.9, 1.4),
      c: pick(leafColors),
    });
  }
}
