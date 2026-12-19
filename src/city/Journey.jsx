import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import NissanKicks, { KICKS_WHEEL_RADIUS } from '../models/NissanKicks';
import { LANE, ROAD_LENGTH, roadFrame } from './layout';
import { stops, scrollToRoad, roadToProgress, STOP_COUNT } from '../constants/journey';

const PAINT = { body: '#B65A45', roof: '#182126' };
// Driving feel. Speeds are road units per second (the car is ~2 units long).
const TRIP_SECONDS = 4.6; // cruising part of a stop-to-stop drive
const ACCEL_TIME = 1.4; // seconds to reach cruising speed
const BRAKE_TIME = 1.8; // seconds to brake to a stop
const MIN_SPEED = 4;
const MAX_SPEED = 40;

// Absolute camera framing for each stop, from its offsets.
const stopCams = stops.map((s) => {
  const f = roadFrame(s.u, {});
  return {
    pos: f.point.clone().add(new THREE.Vector3(...s.cam)),
    look: f.point.clone().add(new THREE.Vector3(...s.look)),
  };
});

/**
 * Drives the car toward the scroll target and frames the camera. Everything
 * reads and writes `journey.current`: { target, car, vel, reduced, compact }.
 */
const Journey = ({ journey, onStopChange }) => {
  const car = useRef();
  const carGroup = useRef();
  const { camera, pointer, size } = useThree();

  const st = useMemo(
    () => ({
      frame: {},
      ahead: {},
      prevU: null,
      spin: 0,
      steer: 0,
      camPos: new THREE.Vector3(),
      camLook: new THREE.Vector3(),
      followPos: new THREE.Vector3(),
      followLook: new THREE.Vector3(),
      wantPos: new THREE.Vector3(),
      wantLook: new THREE.Vector3(),
      lastStop: -2,
      lastSpeed: 0,
      first: true,
      shift: new THREE.Vector2(),
    }),
    []
  );

  // Shift the rendered view so the scene centres in the space the panels leave.
  useEffect(() => {
    const compact = journey.current.compact;
    st.shift.set(compact ? 0 : Math.min(260, size.width * 0.17), compact ? size.height * 0.2 : 0);
    camera.setViewOffset(size.width, size.height, -st.shift.x, st.shift.y, size.width, size.height);
    camera.updateProjectionMatrix();
    return () => {
      camera.clearViewOffset();
    };
  }, [camera, size, journey, st]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const j = journey.current;

    // --- Car progress along the road ---
    // Scroll sets where the car should be; the car drives there at a real,
    // limited speed in road units, accelerating and braking smoothly.
    const targetU = scrollToRoad(j.target);
    if (j.u == null || j.reduced || st.first) {
      j.u = targetU;
      j.speed = 0;
    } else {
      const gap = (targetU - j.u) * ROAD_LENGTH; // world units, signed
      // Each new destination sets the trip's cruising speed so that any drive,
      // short or long, takes about TRIP_SECONDS with a gentle start and stop.
      if (st.tripTarget == null || Math.abs(targetU - st.tripTarget) > 1e-5) {
        st.tripTarget = targetU;
        st.tripV = THREE.MathUtils.clamp(Math.abs(gap) / TRIP_SECONDS, MIN_SPEED, MAX_SPEED);
      }
      const v = st.tripV;
      const accel = v / ACCEL_TIME;
      const decel = v / BRAKE_TIME;
      // Brake so the car stops exactly at the target: v = sqrt(2 a d).
      const want = Math.sign(gap) * Math.min(v, Math.sqrt(2 * decel * Math.abs(gap)));
      const dv = THREE.MathUtils.clamp(want - j.speed, -Math.max(accel, decel) * delta, Math.max(accel, decel) * delta);
      j.speed += dv;
      j.u += (j.speed * delta) / ROAD_LENGTH;
      if (Math.abs(gap) < 0.03 && Math.abs(j.speed) < 0.6) {
        j.u = targetU;
        j.speed = 0;
      }
    }
    j.car = roadToProgress(j.u);
    const u = j.u;
    const f = roadFrame(u, st.frame);
    const g = carGroup.current;
    g.position.copy(f.point).addScaledVector(f.right, LANE);
    const ahead = roadFrame(Math.min(u + 0.002, 1), st.ahead);
    // Follow the slope as well as the heading.
    g.lookAt(ahead.point.x + f.right.x * LANE, ahead.point.y, ahead.point.z + f.right.z * LANE);

    // Wheels, steering, brake lights.
    const parts = car.current;
    const moved = st.prevU == null ? 0 : (u - st.prevU) * ROAD_LENGTH;
    st.prevU = u;
    if (parts) {
      st.spin += moved / KICKS_WHEEL_RADIUS;
      parts.wheels.forEach((w) => w && (w.rotation.x = st.spin));
      const turn = Math.atan2(
        f.tangent.x * ahead.tangent.z - f.tangent.z * ahead.tangent.x,
        f.tangent.x * ahead.tangent.x + f.tangent.z * ahead.tangent.z
      );
      const moving = Math.abs(moved) > 1e-4;
      st.steer = THREE.MathUtils.damp(st.steer, moving ? THREE.MathUtils.clamp(-turn * 6, -0.45, 0.45) : st.steer, 6, delta);
      parts.frontPivots.forEach((p) => p && (p.rotation.y = st.steer));
      const speed = moved / Math.max(delta, 1e-3);
      parts.body.rotation.x = THREE.MathUtils.damp(parts.body.rotation.x, -THREE.MathUtils.clamp(speed, -20, 20) * 0.0015, 4, delta);
      const braking = !moving || Math.abs(j.speed) < st.lastSpeed - 1e-3;
      st.lastSpeed = Math.abs(j.speed);
      if (parts.brake) parts.brake.emissiveIntensity = braking ? 3 : 1.1;
      if (parts.reverse) parts.reverse.emissiveIntensity = moved < -1e-4 ? 3 : 0;
    }

    // --- Camera ---
    // Between stops: a steady elevated chase view from downhill (south), so the
    // climb reads clearly and the camera never swings around the hairpins.
    st.followPos.copy(g.position).add({ x: 0, y: j.compact ? 24 : 20, z: j.compact ? 26 : 22 });
    st.followLook.copy(g.position).add({ x: 0, y: 1, z: -7 });

    const n = STOP_COUNT - 1;
    const k = j.car * n;
    const i = Math.round(k);
    // Blend to the stop's framing over the last ~16 road units of the approach.
    const distToStop = Math.abs(u - stops[i].u) * ROAD_LENGTH;
    const w = 1 - THREE.MathUtils.smoothstep(distToStop, 2, 18);
    const cam = stopCams[i];
    st.wantPos.copy(st.followPos).lerp(cam.pos, w);
    st.wantLook.copy(st.followLook).lerp(cam.look, w);
    if (j.compact) st.wantPos.addScaledVector(st.wantPos.clone().sub(st.wantLook).normalize(), 6 * w);
    if (!j.reduced) {
      st.wantPos.x += pointer.x * 0.5;
      st.wantPos.y += pointer.y * 0.25;
    }

    if (st.first || j.reduced) {
      st.camPos.copy(st.wantPos);
      st.camLook.copy(st.wantLook);
      st.first = false;
    } else {
      const lambda = 1.5;
      st.camPos.x = THREE.MathUtils.damp(st.camPos.x, st.wantPos.x, lambda, delta);
      st.camPos.y = THREE.MathUtils.damp(st.camPos.y, st.wantPos.y, lambda, delta);
      st.camPos.z = THREE.MathUtils.damp(st.camPos.z, st.wantPos.z, lambda, delta);
      st.camLook.x = THREE.MathUtils.damp(st.camLook.x, st.wantLook.x, lambda, delta);
      st.camLook.y = THREE.MathUtils.damp(st.camLook.y, st.wantLook.y, lambda, delta);
      st.camLook.z = THREE.MathUtils.damp(st.camLook.z, st.wantLook.z, lambda, delta);
    }
    camera.position.copy(st.camPos);
    camera.lookAt(st.camLook);

    // Report which stop the car is parked at (and whether it has settled).
    const settled = j.speed === 0 && Math.abs(scrollToRoad(j.target) - u) < 1e-6;
    const parked = settled && distToStop < 0.05 ? i : -1;
    const code = parked * 100 + i;
    if (code !== st.lastStop) {
      st.lastStop = code;
      onStopChange(parked, i);
    }
    j.progressEl?.style.setProperty('--progress', String(j.car));
  });

  return (
    <group ref={carGroup}>
      <NissanKicks ref={car} paint={PAINT} scale={1.15} />
    </group>
  );
};

export default Journey;
