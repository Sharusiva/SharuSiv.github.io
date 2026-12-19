import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { trees } from './districts';

// A soft, slightly lumpy canopy rather than a faceted low-poly blob.
function canopyGeometry() {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 3).deleteAttribute('normal').deleteAttribute('uv'));
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n =
      1 +
      0.09 * Math.sin(v.x * 5.1 + v.y * 2.3) +
      0.07 * Math.sin(v.z * 6.7 - v.x * 3.1) +
      0.05 * Math.sin(v.y * 9.0 + v.z * 4.0);
    v.multiplyScalar(n);
    v.y *= 0.92;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

const Trees = () => {
  const crowns = useRef();
  const trunks = useRef();
  const canopy = useMemo(canopyGeometry, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const c = new THREE.Color();
    trees.forEach((t, i) => {
      const s = t.s;
      e.set(0, (t.x * 7.3 + t.z * 3.1) % (Math.PI * 2), 0);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(t.x, t.y + 1.05 * s, t.z), q, new THREE.Vector3(0.62 * s, 0.7 * s, 0.62 * s));
      crowns.current.setMatrixAt(i, m);
      crowns.current.setColorAt(i, c.set(t.c));
      m.compose(new THREE.Vector3(t.x, t.y + 0.38 * s, t.z), q, new THREE.Vector3(s, s * 0.8, s));
      trunks.current.setMatrixAt(i, m);
    });
    crowns.current.instanceMatrix.needsUpdate = true;
    crowns.current.instanceColor.needsUpdate = true;
    trunks.current.instanceMatrix.needsUpdate = true;
    crowns.current.computeBoundingSphere();
    trunks.current.computeBoundingSphere();
  }, []);

  return (
    <group>
      <instancedMesh ref={crowns} args={[canopy, undefined, trees.length]} castShadow receiveShadow>
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={trunks} args={[undefined, undefined, trees.length]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 1, 6]} />
        <meshStandardMaterial color="#5A4A3C" roughness={0.95} />
      </instancedMesh>
    </group>
  );
};

export default Trees;
