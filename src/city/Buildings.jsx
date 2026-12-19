import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

import { boxes, roofs, rooftops } from './districts';
import { FACADES } from './materials';

const unitBox = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);

// Roof shapes on a unit footprint, base at y = 0.
const roofGeometry = {
  pyramid: new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0),
  hip: new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0),
  gable: (() => {
    // Triangular prism running along x.
    const g = new THREE.BufferGeometry();
    const v = [
      -0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 1, 0, -0.5, 1, 0, // north slope
      0.5, 0, 0.5, -0.5, 0, 0.5, -0.5, 1, 0, 0.5, 1, 0, // south slope
      -0.5, 0, 0.5, -0.5, 0, -0.5, -0.5, 1, 0, // west gable
      0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 1, 0, // east gable
    ];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setIndex([0, 2, 1, 0, 3, 2, 4, 6, 5, 4, 7, 6, 8, 10, 9, 11, 13, 12]);
    g.computeVertexNormals();
    return g;
  })(),
};

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const up = new THREE.Vector3(0, 1, 0);
const pos = new THREE.Vector3();
const scl = new THREE.Vector3();
const col = new THREE.Color();

function useInstances(ref, items, toMatrix, colorOf) {
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((it, i) => {
      toMatrix(it, m4);
      mesh.setMatrixAt(i, m4);
      if (colorOf) mesh.setColorAt(i, col.set(colorOf(it)));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [ref, items, toMatrix, colorOf]);
}

const boxMatrix = (b, m) =>
  m.compose(pos.set(b.x, b.y, b.z), q.setFromAxisAngle(up, b.rot || 0), scl.set(b.w, b.h, b.d));
const boxColor = (b) => b.color || '#ffffff';

const FacadeGroup = ({ mat, items }) => {
  const ref = useRef();
  const material = useMemo(() => FACADES[mat](), [mat]);
  useInstances(ref, items, boxMatrix, boxColor);
  return <instancedMesh ref={ref} args={[unitBox, material, items.length]} castShadow receiveShadow />;
};

const RoofGroup = ({ type, items, color }) => {
  const ref = useRef();
  useInstances(ref, items, boxMatrix);
  return (
    <instancedMesh ref={ref} args={[roofGeometry[type], undefined, items.length]} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.75} flatShading />
    </instancedMesh>
  );
};

const Rooftops = () => {
  const ref = useRef();
  useInstances(ref, rooftops, boxMatrix);
  return (
    <instancedMesh ref={ref} args={[unitBox, undefined, rooftops.length]} castShadow receiveShadow>
      <meshStandardMaterial color="#9FA6A8" roughness={0.8} />
    </instancedMesh>
  );
};

const Buildings = () => {
  const groups = useMemo(() => {
    const byMat = {};
    boxes.forEach((b) => (byMat[b.mat] ||= []).push(b));
    return byMat;
  }, []);
  const roofGroups = useMemo(() => {
    const byType = {};
    roofs.forEach((r) => (byType[r.type] ||= []).push(r));
    return byType;
  }, []);

  return (
    <group>
      {Object.entries(groups).map(([mat, items]) => (
        <FacadeGroup key={mat} mat={mat} items={items} />
      ))}
      {Object.entries(roofGroups).map(([type, items]) => (
        <RoofGroup key={type} type={type} items={items} color="#4E585D" />
      ))}
      <Rooftops />
    </group>
  );
};

export default Buildings;
