import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

import { LAKE_Y } from './layout';
import { SITES } from './districts';
import { cityUniforms } from './materials';

const CONCRETE = '#D4CFC6';

// ---------------------------------------------------------------------------
// CN Tower
// ---------------------------------------------------------------------------
function lathe(points, segments = 64) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments);
}

function finGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0.3, 0);
  s.lineTo(3.7, 0);
  s.lineTo(3.4, 0.7);
  s.quadraticCurveTo(1.6, 6, 0.75, 16.5);
  s.lineTo(0.3, 17.5);
  s.lineTo(0.3, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
  g.translate(0, 0, -0.3);
  return g;
}

export const CN_HEIGHT = 47;

const CNTower = () => {
  const beacon = useRef();
  const pod = useRef();
  const geo = useMemo(
    () => ({
      shaft: lathe([
        [1.75, 0], [1.5, 2], [1.12, 6], [0.82, 12], [0.64, 18], [0.56, 24.6], [0.0, 24.6],
      ]),
      podLower: lathe([[0.56, 24.6], [1.4, 25.3], [2.5, 26.25], [2.6, 26.35], [0, 26.35]]),
      podGlass: lathe([[2.6, 26.35], [2.62, 27.35], [0, 27.35]]),
      podUpper: lathe([[2.62, 27.35], [2.4, 27.7], [1.5, 28.25], [0.55, 28.6], [0, 28.6]]),
      upperShaft: lathe([[0.5, 28.6], [0.46, 33.6], [0, 33.6]]),
      skypod: lathe([[0.46, 33.6], [0.9, 33.85], [0.92, 34.55], [0.5, 34.85], [0.4, 36], [0, 36]]),
      antenna: lathe([[0.26, 36], [0.18, 40], [0.1, 44.5], [0.05, CN_HEIGHT], [0, CN_HEIGHT]], 16),
      fin: finGeometry(),
    }),
    []
  );

  useFrame((state) => {
    const n = cityUniforms.uNight.value;
    if (beacon.current) beacon.current.emissiveIntensity = n * (0.6 + 0.4 * Math.sin(state.clock.elapsedTime * 2.4)) * 4;
    if (pod.current) pod.current.emissiveIntensity = n * 0.9;
  });

  const { x, y, z } = SITES.cnTower;
  return (
    <group position={[x, y - 0.2, z]}>
      <mesh geometry={geo.shaft} castShadow receiveShadow>
        <meshStandardMaterial color={CONCRETE} roughness={0.7} />
      </mesh>
      {[0, 1, 2].map((k) => (
        <mesh key={k} geometry={geo.fin} rotation={[0, (k * Math.PI * 2) / 3 + 0.3, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={CONCRETE} roughness={0.72} />
        </mesh>
      ))}
      <mesh geometry={geo.podLower} castShadow>
        <meshStandardMaterial color="#E6E2DA" roughness={0.5} />
      </mesh>
      <mesh geometry={geo.podGlass}>
        <meshStandardMaterial ref={pod} color="#33444C" metalness={0.7} roughness={0.12} emissive="#FFC98A" emissiveIntensity={0} />
      </mesh>
      <mesh geometry={geo.podUpper} castShadow>
        <meshStandardMaterial color="#E6E2DA" roughness={0.5} />
      </mesh>
      <mesh geometry={geo.upperShaft} castShadow>
        <meshStandardMaterial color={CONCRETE} roughness={0.7} />
      </mesh>
      <mesh geometry={geo.skypod} castShadow>
        <meshStandardMaterial color="#E6E2DA" roughness={0.5} />
      </mesh>
      <mesh geometry={geo.antenna} castShadow>
        <meshStandardMaterial color="#C8C4BC" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, CN_HEIGHT + 0.15, 0]}>
        <sphereGeometry args={[0.12, 12, 8]} />
        <meshStandardMaterial ref={beacon} color="#7A2A20" emissive="#FF3B2A" emissiveIntensity={0} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// Toronto City Hall and Nathan Phillips Square
// ---------------------------------------------------------------------------
function curtainTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3E5460';
  ctx.fillRect(0, 0, 64, 64);
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, 'rgba(255,255,255,0.10)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#D9D5CC';
  ctx.fillRect(0, 0, 9, 64); // vertical concrete fin
  ctx.fillRect(0, 0, 64, 7); // floor slab
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function ribTexture() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 8;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#D6D1C7';
  ctx.fillRect(0, 0, 32, 8);
  ctx.fillStyle = '#BDB8AE';
  ctx.fillRect(0, 0, 4, 8);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// A tower that is a slice of a ring: concave glass face, convex ribbed back.
function curvedTower(cx, cz, rIn, rOut, a0, a1, h, seg = 40) {
  const pos = [];
  const uv = [];
  const idx = [];
  const groups = [];
  const P = (r, a, y) => [cx + r * Math.cos(a), y, cz - r * Math.sin(a)];
  const face = (r, flip, mat, uScale) => {
    const start = pos.length / 3;
    const startIdx = idx.length;
    for (let i = 0; i <= seg; i++) {
      const a = a0 + ((a1 - a0) * i) / seg;
      const u = (r * (a - a0)) / uScale;
      pos.push(...P(r, a, 0), ...P(r, a, h));
      uv.push(u, 0, u, h / uScale);
      if (i < seg) {
        const k = start + i * 2;
        if (flip) idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
        else idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    groups.push([startIdx, idx.length - startIdx, mat]);
  };
  face(rIn, false, 0, 0.5);
  face(rOut, true, 1, 0.5);
  // Roof and end walls.
  const start = pos.length / 3;
  const startIdx = idx.length;
  for (let i = 0; i <= seg; i++) {
    const a = a0 + ((a1 - a0) * i) / seg;
    pos.push(...P(rIn, a, h), ...P(rOut, a, h));
    uv.push(0, 0, 0, 0);
    if (i < seg) {
      const k = start + i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  for (const a of [a0, a1]) {
    const k = pos.length / 3;
    pos.push(...P(rIn, a, 0), ...P(rOut, a, 0), ...P(rIn, a, h), ...P(rOut, a, h));
    uv.push(0, 0, 0, 0, 0, 0, 0, 0);
    if (a === a0) idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    else idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  groups.push([startIdx, idx.length - startIdx, 2]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  groups.forEach(([s, c, m]) => g.addGroup(s, c, m));
  g.computeVertexNormals();
  return g;
}

const CityHall = () => {
  const { x, y, z } = SITES.cityHall;
  const deg = Math.PI / 180;
  const geo = useMemo(
    () => ({
      east: curvedTower(0, 0, 5.4, 6.7, -14 * deg, 70 * deg, 13.2),
      west: curvedTower(0, 0, 5.4, 6.7, 110 * deg, 194 * deg, 10.6),
    }),
    [deg]
  );
  const materials = useMemo(() => {
    const curtain = curtainTexture();
    const ribs = ribTexture();
    return [
      new THREE.MeshStandardMaterial({ map: curtain, roughness: 0.25, metalness: 0.35 }),
      new THREE.MeshStandardMaterial({ map: ribs, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: '#C9C4BA', roughness: 0.85 }),
    ];
  }, []);
  const podiumTop = y + 1.1;

  return (
    <group>
      <group position={[x, podiumTop - 1.1, z]}>
        <mesh geometry={geo.east} material={materials} castShadow receiveShadow />
        <mesh geometry={geo.west} material={materials} castShadow receiveShadow />
      </group>
      {/* Council chamber */}
      <group position={[x, podiumTop, z + 0.4]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[1.7, 2.0, 0.6, 40]} />
          <meshStandardMaterial color="#BEB9AF" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.62, 0]} scale={[1, 0.3, 1]} castShadow receiveShadow>
          <sphereGeometry args={[3.1, 48, 16]} />
          <meshStandardMaterial color="#E7E4DD" roughness={0.6} />
        </mesh>
      </group>
      {/* Reflecting pool and the three arches */}
      <group position={[x, y, -31.6]}>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[10.4, 0.12, 3.2]} />
          <meshStandardMaterial color="#CFCAC0" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[9.8, 2.6]} />
          <meshStandardMaterial color="#557F90" roughness={0.08} metalness={0.2} />
        </mesh>
        {[-3.4, 0, 3.4].map((dx) => (
          <mesh key={dx} position={[dx, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[1.55, 0.09, 10, 40, Math.PI]} />
            <meshStandardMaterial color="#E3DFD7" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------
// Stadium dome beside the tower
// ---------------------------------------------------------------------------
const Dome = () => {
  const { x, y, z } = SITES.dome;
  const R = 7;
  return (
    <group position={[x, y - 0.1, z]}>
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[R, R + 0.3, 1.6, 64]} />
        <meshStandardMaterial color="#CFCAC1" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.6, 0]} scale={[1, 0.42, 1]} castShadow receiveShadow>
        <sphereGeometry args={[R, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#DEDBD4" roughness={0.45} metalness={0.15} />
      </mesh>
      {[-3.5, 0, 3.5].map((d) => (
        <mesh key={d} position={[d, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 0.42, 1]}>
          <torusGeometry args={[Math.sqrt(R * R - d * d) + 0.02, 0.05, 6, 48, Math.PI]} />
          <meshStandardMaterial color="#B9B5AD" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------
// Overlook at the summit
// ---------------------------------------------------------------------------
const Overlook = () => {
  const { x, y, z } = SITES.overlook;
  const r = 5.1;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[r, r, 0.9, 64, 1, true, -1.95, 2.35]} />
        <meshStandardMaterial color="#9FB4BD" transparent opacity={0.28} roughness={0.05} metalness={0.3} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2 - 0.4]}>
        <torusGeometry args={[r, 0.045, 6, 64, 2.35]} />
        <meshStandardMaterial color="#3C474E" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// Harbourfront: a pier and a few sailboats
// ---------------------------------------------------------------------------
const Sailboat = ({ position, heading, animate, phase }) => {
  const ref = useRef();
  useFrame((state) => {
    if (!animate || !ref.current) return;
    const t = state.clock.elapsedTime + phase;
    ref.current.position.y = LAKE_Y + 0.05 + Math.sin(t * 1.1) * 0.04;
    ref.current.rotation.z = Math.sin(t * 0.9) * 0.04;
  });
  const sail = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0, 2.4);
    s.lineTo(1.1, 0.1);
    s.lineTo(0, 0);
    return new THREE.ShapeGeometry(s);
  }, []);
  return (
    <group ref={ref} position={[position[0], LAKE_Y + 0.05, position[1]]} rotation={[0, heading, 0]}>
      <mesh position={[0, 0.12, 0]} scale={[0.42, 0.22, 1.5]} castShadow>
        <sphereGeometry args={[1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#F2F0EA" roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.4, 0.2]}>
        <cylinderGeometry args={[0.025, 0.025, 2.6, 6]} />
        <meshStandardMaterial color="#C8C4BC" />
      </mesh>
      <mesh geometry={sail} position={[0, 0.25, 0.22]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <meshStandardMaterial color="#F7F5EF" roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const Harbour = ({ animate }) => (
  <group>
    <group position={[-21, LAKE_Y + 0.5, 36.5]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.18, 10]} />
        <meshStandardMaterial color="#9C8468" roughness={0.9} />
      </mesh>
      {[-4.5, -2, 0.5, 3, 4.8].map((dz) =>
        [-0.7, 0.7].map((dx) => (
          <mesh key={`${dz}${dx}`} position={[dx, -0.5, dz]}>
            <cylinderGeometry args={[0.08, 0.08, 1, 6]} />
            <meshStandardMaterial color="#5E5146" />
          </mesh>
        ))
      )}
    </group>
    <Sailboat position={[-27, 41]} heading={0.6} animate={animate} phase={0} />
    <Sailboat position={[-11, 47]} heading={-0.4} animate={animate} phase={1.7} />
    <Sailboat position={[8, 44]} heading={1.2} animate={animate} phase={3.1} />
    <Sailboat position={[-42, 52]} heading={2.2} animate={animate} phase={4.4} />
  </group>
);

const Landmarks = ({ animate = true }) => (
  <group>
    <CNTower />
    <CityHall />
    <Dome />
    <Overlook />
    <Harbour animate={animate} />
  </group>
);

export default Landmarks;
