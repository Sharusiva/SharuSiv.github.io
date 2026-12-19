import * as THREE from 'three';

// ---------------------------------------------------------------------------
// The whole city is one hillside rising north (-z) from Lake Ontario (+z).
// A single road curve climbs it in four rows joined by hairpins. Terrain,
// sidewalks, street furniture, the car and the camera all read from the
// functions in this file, so they always agree with each other.
// ---------------------------------------------------------------------------

export const LAKE_Y = -0.6;
export const ROAD_HALF = 1.3; // two lanes
export const SIDEWALK = 1.25;
export const LANE = 0.62; // lane centre offset from the road centre line

const smooth = (a, b, x) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export { smooth as smoothstep };

// Gentle hill: steeper at the bottom, easing out near the summit.
export function hillBase(x, z) {
  const t = THREE.MathUtils.clamp((31 - z) / 70, 0, 1);
  const hill = 18 * (0.82 * t + 0.18 * t * t);
  const roll = 0.45 * Math.sin(x * 0.09 + z * 0.05) * t;
  const shore = -1.85 * smooth(31, 35.5, z);
  return 0.25 + hill + roll + shore;
}

// A ravine (Toronto has many) running down to the lake on the west side.
export function ravineMask(x, z) {
  const cx = -45 + 2 * Math.sin(z * 0.12);
  const across = Math.exp(-Math.pow((x - cx) / 4.6, 2));
  return across * smooth(-24, -13, z);
}

export function rawGround(x, z) {
  return hillBase(x, z) - 3.4 * ravineMask(x, z);
}

// ---------------------------------------------------------------------------
// Road
// ---------------------------------------------------------------------------
// [x, z] control points. y comes from the hill, so the road always sits on it.
const CONTROL = [
  [-40, 28.4], [-30, 28], [-14, 28], [2, 28], [18, 27.8], [30, 27.2],
  [38.5, 24.6], [42, 19], [39.6, 13.2], [31, 10.3],
  [16, 10], [0, 10], [-16, 10], [-30, 9.8],
  [-39, 7], [-43, 1], [-40.6, -5], [-32, -7.7],
  [-16, -8], [-2, -8], [14, -8], [30, -8.3],
  [39, -11], [42.5, -17], [39.6, -23], [31, -25.7],
  [16, -26], [2, -26], [-12, -26.6], [-21.5, -28.8], [-27, -32.6], [-29.5, -36],
];

export const roadCurve = new THREE.CatmullRomCurve3(
  CONTROL.map(([x, z]) => new THREE.Vector3(x, hillBase(x, z) + 0.02, z)),
  false,
  'centripetal'
);
export const ROAD_LENGTH = roadCurve.getLength();

// Dense arc-length samples, reused by everything that follows the road.
export const ROAD_SAMPLES = 1800;
export const road = (() => {
  const pts = roadCurve.getSpacedPoints(ROAD_SAMPLES);
  const tangents = [];
  const rights = [];
  for (let i = 0; i <= ROAD_SAMPLES; i++) {
    const t = roadCurve.getTangentAt(i / ROAD_SAMPLES).normalize();
    tangents.push(t);
    // Right-hand side of the direction of travel.
    rights.push(new THREE.Vector3(-t.z, 0, t.x).normalize());
  }
  return { pts, tangents, rights };
})();

export function roadFrame(u, target = {}) {
  const k = THREE.MathUtils.clamp(u, 0, 1) * ROAD_SAMPLES;
  const i = Math.min(Math.floor(k), ROAD_SAMPLES - 1);
  const f = k - i;
  target.point = (target.point || new THREE.Vector3()).lerpVectors(road.pts[i], road.pts[i + 1], f);
  target.tangent = (target.tangent || new THREE.Vector3())
    .lerpVectors(road.tangents[i], road.tangents[i + 1], f)
    .normalize();
  target.right = (target.right || new THREE.Vector3()).set(-target.tangent.z, 0, target.tangent.x).normalize();
  return target;
}

// Spatial hash over the road samples for fast nearest-road queries.
const CELL = 4;
const grid = new Map();
road.pts.forEach((p, i) => {
  const key = `${Math.floor(p.x / CELL)},${Math.floor(p.z / CELL)}`;
  if (!grid.has(key)) grid.set(key, []);
  grid.get(key).push(i);
});

export function nearestRoad(x, z, reach = 2) {
  const cx = Math.floor(x / CELL);
  const cz = Math.floor(z / CELL);
  let best = -1;
  let bestD = Infinity;
  for (let i = -reach; i <= reach; i++) {
    for (let j = -reach; j <= reach; j++) {
      const list = grid.get(`${cx + i},${cz + j}`);
      if (!list) continue;
      for (const k of list) {
        const p = road.pts[k];
        const d = (p.x - x) ** 2 + (p.z - z) ** 2;
        if (d < bestD) {
          bestD = d;
          best = k;
        }
      }
    }
  }
  return best < 0 ? null : { index: best, dist: Math.sqrt(bestD), point: road.pts[best] };
}

// Nearest arc-length position (0..1) on the road to a point.
export function roadUAt(x, z) {
  const n = nearestRoad(x, z, 4);
  return n ? n.index / ROAD_SAMPLES : 0;
}

// ---------------------------------------------------------------------------
// Flat pads: plazas, lawns and landmark platforms the ground levels out for.
// ---------------------------------------------------------------------------
export const pads = [];
export function addPad(pad) {
  // pad: { x, z, w, d } rectangle (axis aligned) or { x, z, r } circle; optional y.
  const y = pad.y ?? hillBase(pad.x, pad.z);
  pads.push({ margin: 3, ...pad, y });
  return y;
}

function padWeight(p, x, z) {
  let d;
  if (p.r) d = Math.hypot(x - p.x, z - p.z) - p.r;
  else d = Math.max(Math.abs(x - p.x) - p.w / 2, Math.abs(z - p.z) - p.d / 2);
  return 1 - smooth(0, p.margin, d);
}

// Final ground height: the raw hill, graded flat under the road and pads.
export function ground(x, z) {
  let h = rawGround(x, z);
  for (const p of pads) {
    const w = padWeight(p, x, z);
    if (w > 0) h = THREE.MathUtils.lerp(h, p.y - 0.02, w);
  }
  const n = nearestRoad(x, z);
  if (n) {
    const roadY = n.point.y - 0.04;
    let w = 1 - smooth(ROAD_HALF + SIDEWALK + 0.4, ROAD_HALF + SIDEWALK + 5, n.dist);
    // Where the road runs well above the ground it is a bridge: don't fill under it.
    w *= 1 - smooth(1.0, 2.2, roadY - h);
    if (w > 0) h = THREE.MathUtils.lerp(h, roadY, w);
  }
  return h;
}

// Is the road at sample i carried on a bridge?
export function bridgeClearance(i) {
  const p = road.pts[i];
  return p.y - rawGround(p.x, p.z);
}

// ---------------------------------------------------------------------------
// Secondary streets (drawn, not driven): straight north-south avenues.
// ---------------------------------------------------------------------------
export const avenues = [
  { name: 'University Ave', x: -16, z0: 28, z1: 6, width: 2.6, median: true },
  { name: 'Bay St', x: 5, z0: 28, z1: -26, width: 2.2 },
  { name: 'Yonge St', x: 24, z0: 28, z1: -46, width: 2.2 },
];
