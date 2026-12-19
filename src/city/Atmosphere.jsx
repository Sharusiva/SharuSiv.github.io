import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Sky } from '@react-three/drei';
import * as THREE from 'three';

import { cityUniforms } from './materials';
import { lampMaterial } from './Road';
import { roadFrame } from './layout';
import { scrollToRoad } from '../constants/journey';

// Morning at the lake, clear afternoon mid-city, golden hour at the top.
const KEYS = [
  { s: 0, sun: [0.62, 0.42, 0.66], color: '#FFE7CC', power: 2.5, sky: '#DCE6EC', groundC: '#7D7A70', hemi: 0.95, fog: '#DCE4E8', turbidity: 3.2, rayleigh: 1.1, exposure: 1.0 },
  { s: 0.5, sun: [0.22, 0.88, 0.42], color: '#FFFFFF', power: 3.0, sky: '#E3ECF2', groundC: '#7D7A70', hemi: 1.0, fog: '#D8E3EA', turbidity: 2.4, rayleigh: 0.7, exposure: 1.0 },
  { s: 0.82, sun: [-0.62, 0.42, 0.56], color: '#FFE2B8', power: 2.7, sky: '#E8E3DA', groundC: '#7A7066', hemi: 0.9, fog: '#E2DDD3', turbidity: 3.5, rayleigh: 1.2, exposure: 1.0 },
  { s: 1, sun: [-0.8, 0.14, 0.42], color: '#FFB46E', power: 2.4, sky: '#F1D9BE', groundC: '#5E4E42', hemi: 0.72, fog: '#E9CFB0', turbidity: 6.5, rayleigh: 2.4, exposure: 1.05 },
];

const tmpA = new THREE.Color();
const tmpB = new THREE.Color();
function sample(s) {
  let i = 0;
  while (i < KEYS.length - 2 && s > KEYS[i + 1].s) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = THREE.MathUtils.smoothstep(s, a.s, b.s);
  const mix = (k) => a[k] + (b[k] - a[k]) * t;
  const col = (k, out) => out.copy(tmpA.set(a[k])).lerp(tmpB.set(b[k]), t);
  return { t, a, b, mix, col };
}

const Atmosphere = ({ journey, shadowSize = 2048 }) => {
  const sun = useRef();
  const hemi = useRef();
  const sky = useRef();
  const { scene, gl } = useThree();
  const state = useMemo(
    () => ({
      dir: new THREE.Vector3(),
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      color: new THREE.Color(),
      sky: new THREE.Color(),
      groundC: new THREE.Color(),
      fog: new THREE.Color(),
      frame: {},
    }),
    []
  );

  useMemo(() => {
    scene.fog = new THREE.Fog('#DCE4E8', 60, 185);
  }, [scene]);

  useFrame(() => {
    const s = journey.current.car;
    const k = sample(s);
    state.dir.copy(state.a.fromArray(k.a.sun)).lerp(state.b.fromArray(k.b.sun), k.t).normalize();

    // Keep the shadow camera centred on the car so shadows stay crisp.
    const f = roadFrame(journey.current.u ?? scrollToRoad(s), state.frame);
    const light = sun.current;
    light.position.copy(f.point).addScaledVector(state.dir, 90);
    light.target.position.copy(f.point);
    light.target.updateMatrixWorld();
    light.color.copy(k.col('color', state.color));
    light.intensity = k.mix('power');

    hemi.current.color.copy(k.col('sky', state.sky));
    hemi.current.groundColor.copy(k.col('groundC', state.groundC));
    hemi.current.intensity = k.mix('hemi');
    scene.fog.color.copy(k.col('fog', state.fog));

    const u = sky.current.material.uniforms;
    u.sunPosition.value.copy(state.dir).multiplyScalar(1000);
    u.turbidity.value = k.mix('turbidity');
    u.rayleigh.value = k.mix('rayleigh');
    gl.toneMappingExposure = k.mix('exposure');

    // Street lamps and lit windows come on toward the end.
    const night = THREE.MathUtils.smoothstep(s, 0.84, 1);
    cityUniforms.uNight.value = night;
    lampMaterial.emissiveIntensity = night * 2.2;
  });

  return (
    <>
      <Sky ref={sky} distance={450} sunPosition={[0.6, 0.4, 0.6]} mieCoefficient={0.004} mieDirectionalG={0.86} />
      <hemisphereLight ref={hemi} args={['#DCE6EC', '#7D7A70', 1]} />
      <directionalLight
        ref={sun}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
        shadow-camera-near={10}
        shadow-camera-far={200}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      {/* Soft studio-style reflections for glass, water and paint. */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.4} color="#EAF2F7" position={[0, 6, -10]} scale={[30, 8, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#F6EFE4" position={[0, 6, 10]} rotation={[0, Math.PI, 0]} scale={[30, 8, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#DDE7EE" position={[10, 4, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[20, 6, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#DDE7EE" position={[-10, 4, 0]} rotation={[0, Math.PI / 2, 0]} scale={[20, 6, 1]} />
        <Lightformer form="circle" intensity={2} color="#FFFFFF" position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} scale={8} />
        <Lightformer form="rect" intensity={0.25} color="#8E8A80" position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[30, 30, 1]} />
      </Environment>
    </>
  );
};

export default Atmosphere;
