import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

import {
  avenues,
  bridgeClearance,
  ground,
  rawGround,
  road,
  ROAD_HALF,
  ROAD_LENGTH,
  ROAD_SAMPLES,
  roadUAt,
  SIDEWALK,
  LANE,
} from './layout';
import { lights } from './districts';
import { cityUniforms } from './materials';

// Strip along the road between two lateral offsets (right of travel is +).
function strip(a, b, lift, i0 = 0, i1 = ROAD_SAMPLES, uvScale = 1) {
  const positions = [];
  const uvs = [];
  const index = [];
  for (let i = i0; i <= i1; i++) {
    const p = road.pts[i];
    const r = road.rights[i];
    const v = ((i / ROAD_SAMPLES) * ROAD_LENGTH) / uvScale;
    positions.push(p.x + r.x * a, p.y + lift, p.z + r.z * a, p.x + r.x * b, p.y + lift, p.z + r.z * b);
    uvs.push(0, v, 1, v);
    if (i < i1) {
      const k = (i - i0) * 2;
      index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// Vertical face along the road at a lateral offset, from y+lo to y+hi.
function wall(offset, lo, hi, facing, i0 = 0, i1 = ROAD_SAMPLES) {
  const positions = [];
  const index = [];
  for (let i = i0; i <= i1; i++) {
    const p = road.pts[i];
    const r = road.rights[i];
    const x = p.x + r.x * offset;
    const z = p.z + r.z * offset;
    positions.push(x, p.y + lo, z, x, p.y + hi, z);
    if (i < i1) {
      const k = (i - i0) * 2;
      if (facing > 0) index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      else index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function merge(geos) {
  // Minimal merge for non-indexed + indexed BufferGeometries with position (+uv).
  let total = 0;
  geos.forEach((g) => (total += g.attributes.position.count));
  const pos = new Float32Array(total * 3);
  const idx = [];
  let o = 0;
  geos.forEach((g) => {
    pos.set(g.attributes.position.array, o * 3);
    g.index.array.forEach((k) => idx.push(k + o));
    o += g.attributes.position.count;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setIndex(idx);
  out.computeVertexNormals();
  return out;
}

function dashTexture() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 4, 34);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function asphaltTexture() {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#80868b';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 2400; i++) {
    const v = 110 + Math.random() * 50;
    ctx.fillStyle = `rgba(${v},${v},${v + 4},0.35)`;
    ctx.fillRect(Math.random() * s, Math.random() * s, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Contiguous sample ranges where the road is carried on a bridge.
function bridgeRanges() {
  const out = [];
  let start = -1;
  for (let i = 0; i <= ROAD_SAMPLES; i++) {
    const on = bridgeClearance(i) > 0.9;
    if (on && start < 0) start = i;
    if ((!on || i === ROAD_SAMPLES) && start >= 0) {
      if (i - start > 8) out.push([Math.max(0, start - 6), Math.min(ROAD_SAMPLES, i + 6)]);
      start = -1;
    }
  }
  return out;
}

const Bridges = () => {
  const { deck, piers } = useMemo(() => {
    const ranges = bridgeRanges();
    const edge = ROAD_HALF + SIDEWALK;
    const parts = [];
    const pierList = [];
    ranges.forEach(([i0, i1]) => {
      parts.push(strip(-edge, edge, -0.75, i0, i1));
      parts.push(wall(-edge, -0.75, 0.55, -1, i0, i1));
      parts.push(wall(edge, -0.75, 0.55, 1, i0, i1));
      parts.push(wall(-edge + 0.2, 0.09, 0.55, 1, i0, i1));
      parts.push(wall(edge - 0.2, 0.09, 0.55, -1, i0, i1));
      parts.push(strip(-edge, -edge + 0.2, 0.55, i0, i1));
      parts.push(strip(edge - 0.2, edge, 0.55, i0, i1));
      // flip bottom so it faces down
      const bottom = strip(edge, -edge, -0.75, i0, i1);
      parts.push(bottom);
      for (let i = i0 + 14; i < i1 - 8; i += 26) {
        const p = road.pts[i];
        const g = rawGround(p.x, p.z);
        if (p.y - g > 1.4) pierList.push({ x: p.x, z: p.z, top: p.y - 0.7, bottom: g - 0.6, rot: Math.atan2(road.tangents[i].x, road.tangents[i].z) });
      }
    });
    return { deck: parts.length ? merge(parts) : null, piers: pierList };
  }, []);
  if (!deck) return null;
  return (
    <group>
      <mesh geometry={deck} castShadow receiveShadow>
        <meshStandardMaterial color="#B8B3A9" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      {piers.map((p, k) => (
        <mesh
          key={k}
          position={[p.x, (p.top + p.bottom) / 2, p.z]}
          rotation={[0, p.rot, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[2.2, p.top - p.bottom, 0.7]} />
          <meshStandardMaterial color="#B0AA9F" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

// Streetcar tracks along the University district / Queen's Park row.
export const TRACK = (() => {
  const a = Math.round(roadUAt(33, 10.4) * ROAD_SAMPLES);
  const b = Math.round(roadUAt(-31, 9.8) * ROAD_SAMPLES);
  return [Math.min(a, b), Math.max(a, b)];
})();

const Tracks = () => {
  const geo = useMemo(() => {
    const [i0, i1] = TRACK;
    const parts = [];
    for (const lane of [-LANE, LANE]) {
      for (const rail of [-0.3, 0.3]) parts.push(strip(lane + rail - 0.03, lane + rail + 0.03, 0.012, i0, i1));
    }
    return merge(parts);
  }, []);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#8E9397" metalness={0.8} roughness={0.35} />
    </mesh>
  );
};

// Avenues: straight streets draped on the hillside.
function avenueGeometry(a, w, lift) {
  const positions = [];
  const index = [];
  const cols = 4;
  const step = 0.6;
  const rows = Math.ceil((a.z0 - a.z1) / step);
  for (let r = 0; r <= rows; r++) {
    const z = a.z0 - Math.min(r * step, a.z0 - a.z1);
    for (let c = 0; c <= cols; c++) {
      const x = a.x - w / 2 + (w * c) / cols;
      positions.push(x, ground(x, z) + lift, z);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = r * (cols + 1) + c;
      index.push(k, k + cols + 1, k + 1, k + 1, k + cols + 1, k + cols + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

const Avenues = () => {
  const geos = useMemo(
    () =>
      avenues.map((a) => ({
        road: avenueGeometry(a, a.width, 0.04),
        median: a.median ? avenueGeometry(a, 0.9, 0.12) : null,
        walks: [
          avenueGeometry({ ...a, x: a.x - a.width / 2 - 0.45 }, 0.9, 0.07),
          avenueGeometry({ ...a, x: a.x + a.width / 2 + 0.45 }, 0.9, 0.07),
        ],
      })),
    []
  );
  return (
    <group>
      {geos.map((g, i) => (
        <group key={i}>
          <mesh geometry={g.road} receiveShadow>
            <meshStandardMaterial color="#4A5055" roughness={0.92} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
          {g.walks.map((w, k) => (
            <mesh key={k} geometry={w} receiveShadow>
              <meshStandardMaterial color="#D2CDC2" roughness={0.9} polygonOffset polygonOffsetFactor={-3} />
            </mesh>
          ))}
          {g.median && (
            <mesh geometry={g.median} receiveShadow>
              <meshStandardMaterial color="#6E8560" roughness={0.95} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

// Street lights: pole, arm and lamp head, instanced.
export const lampMaterial = new THREE.MeshStandardMaterial({
  color: '#F3EEE2',
  emissive: '#FFD9A0',
  emissiveIntensity: 0,
});

const StreetLights = () => {
  const poles = useRef();
  const arms = useRef();
  const heads = useRef();
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const basis = new THREE.Matrix4();
    const xAxis = new THREE.Vector3();
    const yAxis = new THREE.Vector3(0, 1, 0);
    const zAxis = new THREE.Vector3();
    const t = new THREE.Matrix4();
    lights.forEach(({ i, side }, k) => {
      const p = road.pts[i];
      const r = road.rights[i];
      const base = new THREE.Vector3(p.x + r.x * side * (ROAD_HALF + 0.35), p.y + 0.09, p.z + r.z * side * (ROAD_HALF + 0.35));
      xAxis.set(-r.x * side, 0, -r.z * side).normalize(); // toward the road
      zAxis.crossVectors(xAxis, yAxis).normalize();
      basis.makeBasis(xAxis, yAxis, zAxis).setPosition(base);
      poles.current.setMatrixAt(k, m.copy(basis).multiply(t.makeTranslation(0, 1.25, 0)));
      arms.current.setMatrixAt(k, m.copy(basis).multiply(t.makeTranslation(0.42, 2.45, 0)));
      heads.current.setMatrixAt(k, m.copy(basis).multiply(t.makeTranslation(0.82, 2.41, 0)));
    });
    [poles, arms, heads].forEach((r) => {
      r.current.instanceMatrix.needsUpdate = true;
      r.current.computeBoundingSphere();
    });
  }, []);
  return (
    <group>
      <instancedMesh ref={poles} args={[undefined, undefined, lights.length]} castShadow>
        <cylinderGeometry args={[0.045, 0.06, 2.5, 8]} />
        <meshStandardMaterial color="#3C474E" metalness={0.4} roughness={0.5} />
      </instancedMesh>
      <instancedMesh ref={arms} args={[undefined, undefined, lights.length]} castShadow>
        <boxGeometry args={[0.85, 0.05, 0.05]} />
        <meshStandardMaterial color="#3C474E" metalness={0.4} roughness={0.5} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, lampMaterial, lights.length]}>
        <boxGeometry args={[0.36, 0.07, 0.16]} />
      </instancedMesh>
    </group>
  );
};

const Road = () => {
  const geo = useMemo(() => {
    const edge = ROAD_HALF + SIDEWALK;
    return {
      asphalt: strip(-ROAD_HALF, ROAD_HALF, 0, 0, ROAD_SAMPLES, 6),
      walks: merge([
        strip(-edge, -ROAD_HALF, 0.09),
        strip(ROAD_HALF, edge, 0.09),
        wall(-ROAD_HALF, -0.02, 0.09, 1),
        wall(ROAD_HALF, -0.02, 0.09, -1),
        wall(-edge, -0.4, 0.09, -1),
        wall(edge, -0.4, 0.09, 1),
      ]),
      centre: strip(-0.05, 0.05, 0.006, 0, ROAD_SAMPLES, 2.4),
      edges: merge([strip(-ROAD_HALF + 0.12, -ROAD_HALF + 0.19, 0.006), strip(ROAD_HALF - 0.19, ROAD_HALF - 0.12, 0.006)]),
    };
  }, []);
  const dash = useMemo(dashTexture, []);
  const asphalt = useMemo(asphaltTexture, []);

  return (
    <group>
      <mesh geometry={geo.asphalt} receiveShadow>
        <meshStandardMaterial color="#5A6066" map={asphalt} roughness={0.9} />
      </mesh>
      <mesh geometry={geo.walks} receiveShadow castShadow>
        <meshStandardMaterial color="#D3CEC3" roughness={0.88} />
      </mesh>
      <mesh geometry={geo.centre}>
        <meshBasicMaterial color="#D9B44A" alphaMap={dash} transparent depthWrite={false} />
      </mesh>
      <mesh geometry={geo.edges}>
        <meshBasicMaterial color="#E9E6DE" />
      </mesh>
      <Tracks />
      <Bridges />
      <Avenues />
      <StreetLights />
    </group>
  );
};

export { cityUniforms };
export default Road;
