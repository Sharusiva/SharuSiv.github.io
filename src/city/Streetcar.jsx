import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

import { LANE, roadFrame, ROAD_SAMPLES } from './layout';
import { TRACK } from './Road';

const RED = '#C8372D';

// A two-section, bidirectional streetcar in the spirit of the TTC's.
function Section({ length, cab }) {
  return (
    <group>
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.95, length]} />
        <meshStandardMaterial color={RED} roughness={0.45} metalness={0.15} />
      </mesh>
      {/* Window band */}
      <mesh position={[0, 0.82, 0]}>
        <boxGeometry args={[0.935, 0.34, length - 0.3]} />
        <meshStandardMaterial color="#1E272C" roughness={0.15} metalness={0.5} />
      </mesh>
      {/* Lower skirt */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.9, 0.12, length - 0.1]} />
        <meshStandardMaterial color="#2A2F33" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[0.8, 0.08, length - 0.2]} />
        <meshStandardMaterial color="#D9D6CF" roughness={0.6} />
      </mesh>
      {cab && (
        <mesh position={[0, 0.78, (cab * length) / 2]}>
          <boxGeometry args={[0.8, 0.42, 0.06]} />
          <meshStandardMaterial color="#1E272C" roughness={0.1} metalness={0.6} />
        </mesh>
      )}
    </group>
  );
}

const Streetcar = ({ animate = true }) => {
  const group = useRef();
  const state = useRef({ t: 0.3, dir: 1, pause: 0 });
  const frame = useMemo(() => ({}), []);
  const [i0, i1] = TRACK;
  const u0 = i0 / ROAD_SAMPLES + 0.004;
  const u1 = i1 / ROAD_SAMPLES - 0.004;

  useFrame((_, delta) => {
    const s = state.current;
    if (animate) {
      if (s.pause > 0) s.pause -= delta;
      else {
        s.t += s.dir * delta * 0.022;
        if (s.t > 1 || s.t < 0) {
          s.t = THREE.MathUtils.clamp(s.t, 0, 1);
          s.dir = -s.dir;
          s.pause = 4;
        }
      }
    }
    const eased = THREE.MathUtils.smootherstep(s.t, 0, 1);
    const f = roadFrame(u0 + (u1 - u0) * eased, frame);
    // Runs on the opposite lane to the car.
    const p = f.point.clone().addScaledVector(f.right, -LANE);
    const g = group.current;
    g.position.copy(p);
    const look = p.clone().addScaledVector(f.tangent, s.dir === 1 ? 1 : -1);
    g.lookAt(look);
  });

  return (
    <group ref={group}>
      <group position={[0, 0.02, 1.1]}>
        <Section length={2.1} cab={1} />
      </group>
      <group position={[0, 0.02, -1.1]}>
        <Section length={2.1} cab={-1} />
      </group>
      {/* Pantograph */}
      <mesh position={[0, 1.42, 0.4]} rotation={[0.6, 0, 0]}>
        <boxGeometry args={[0.04, 0.5, 0.04]} />
        <meshStandardMaterial color="#2A2F33" />
      </mesh>
    </group>
  );
};

export default Streetcar;
