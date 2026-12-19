import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

import { ground, LAKE_Y, ravineMask, smoothstep } from './layout';
import { islands, SITES } from './districts';

const PAVING = new THREE.Color('#CBC5B8');
const PLAZA = new THREE.Color('#DAD4C8');
const GRASS = new THREE.Color('#71865F');
const GRASS_DEEP = new THREE.Color('#5A7150');
const SAND = new THREE.Color('#C9B99C');
const SHALLOWS = new THREE.Color('#6E8A8C');

function inRect(x, z, cx, cz, hw, hd) {
  return Math.abs(x - cx) < hw && Math.abs(z - cz) < hd;
}

// How "park" a point is: lawns, the ravine, the summit and the waterfront.
function greenness(x, z) {
  let g = 0;
  g = Math.max(g, smoothstep(0.12, 0.35, ravineMask(x, z)));
  g = Math.max(g, 1 - smoothstep(14, 19, Math.hypot(x + 38, z + 47)));
  g = Math.max(g, 1 - smoothstep(8, 10, Math.hypot(x + 55, z + 35)) * 0.4);
  if (inRect(x, z, -16, 0.5, 15.5, 8)) g = Math.max(g, 1);
  if (inRect(x, z, 14, 5.2, 9, 2.6)) g = Math.max(g, 1);
  if (z > 29.2 && z < 33) g = Math.max(g, 1);
  g = Math.max(g, smoothstep(-50, -56, z));
  if (x < -52 || x > 58) g = Math.max(g, 0.55);
  return g;
}

function plazaness(x, z) {
  if (inRect(x, z, 13, -32, 9.5, 4.2)) return 1; // Nathan Phillips Square
  if (inRect(x, z, -4, -11, 7, 2.2)) return 1; // MaRS forecourt
  if (Math.hypot(x - SITES.overlook.x, z - SITES.overlook.z) < 5.4) return 1;
  if (Math.hypot(x - SITES.cnTower.x, z - SITES.cnTower.z) < 4.8) return 1;
  return 0;
}

function noise(x, z) {
  return (
    Math.sin(x * 0.73 + z * 0.31) * 0.5 +
    Math.sin(x * 1.91 - z * 1.37) * 0.3 +
    Math.sin(x * 4.1 + z * 3.3) * 0.2
  );
}

function buildTerrain() {
  const W = 260;
  const D = 170;
  const seg = [260, 170];
  const g = new THREE.PlaneGeometry(W, D, seg[0], seg[1]);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, -45); // z from -130 to 40
  const pos = g.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = ground(x, z);
    pos.setY(i, y);
    const n = noise(x, z);
    const green = greenness(x, z);
    c.copy(PAVING).lerp(PLAZA, plazaness(x, z));
    c.lerp(GRASS, green).lerp(GRASS_DEEP, green * (0.35 + 0.25 * n));
    // Beach and shallows at the lake edge.
    const shore = smoothstep(LAKE_Y + 0.9, LAKE_Y - 0.1, y);
    c.lerp(SAND, shore * smoothstep(28, 31.5, z));
    c.lerp(SHALLOWS, smoothstep(LAKE_Y, LAKE_Y - 0.8, y));
    c.multiplyScalar(1 + n * 0.035);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

// Tileable normal map for gentle ripples, generated once.
function rippleNormalMap() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const h = (x, y) => {
    const a = (x / size) * Math.PI * 2;
    const b = (y / size) * Math.PI * 2;
    return (
      Math.sin(a * 3 + Math.sin(b * 2) * 1.5) * 0.5 +
      Math.sin(b * 5 + a * 2) * 0.3 +
      Math.sin(a * 9 - b * 7) * 0.15 +
      Math.sin(a * 17 + b * 13) * 0.05
    );
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = h(x + 1, y) - h(x - 1, y);
      const dy = h(x, y + 1) - h(x, y - 1);
      const n = new THREE.Vector3(-dx * 2.5, -dy * 2.5, 1).normalize();
      const k = (y * size + x) * 4;
      img.data[k] = (n.x * 0.5 + 0.5) * 255;
      img.data[k + 1] = (n.y * 0.5 + 0.5) * 255;
      img.data[k + 2] = (n.z * 0.5 + 0.5) * 255;
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(60, 40);
  return tex;
}

const Water = ({ animate }) => {
  const normalMap = useMemo(rippleNormalMap, []);
  useFrame((_, delta) => {
    if (!animate) return;
    normalMap.offset.x += delta * 0.004;
    normalMap.offset.y += delta * 0.0025;
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, LAKE_Y, 120]} receiveShadow>
      <planeGeometry args={[900, 260]} />
      <meshStandardMaterial
        color="#426D80"
        roughness={0.14}
        metalness={0.1}
        normalMap={normalMap}
        normalScale={new THREE.Vector2(0.35, 0.35)}
        envMapIntensity={0.9}
      />
    </mesh>
  );
};

const Islands = () => (
  <group>
    {islands.map((isl, i) => (
      <group key={i} position={[isl.x, LAKE_Y - 0.25, isl.z]}>
        <mesh scale={[isl.rx, 0.75, isl.rz]} receiveShadow>
          <sphereGeometry args={[1, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#6F845E" roughness={0.95} />
        </mesh>
        <mesh scale={[isl.rx * 1.04, 0.3, isl.rz * 1.12]} position={[0, -0.05, 0]}>
          <sphereGeometry args={[1, 48, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#C9B99C" roughness={1} />
        </mesh>
      </group>
    ))}
  </group>
);

const Terrain = ({ animate = true }) => {
  const geometry = useMemo(buildTerrain, []);
  return (
    <group>
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.95} />
      </mesh>
      <Water animate={animate} />
      <Islands />
    </group>
  );
};

export default Terrain;
