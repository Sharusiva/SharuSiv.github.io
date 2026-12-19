import * as THREE from 'three';

// Shared uniforms the lighting rig animates (dusk window lights, lamps).
export const cityUniforms = {
  uNight: { value: 0 },
};

/**
 * Facade material: a MeshStandardMaterial whose fragment shader draws a window
 * grid in real-world units, so instanced boxes of any size get correctly sized
 * windows. Works with a unit box whose base sits at y = 0.
 */
export function facadeMaterial({
  wall = '#ffffff',
  glass = '#2F3D44',
  roof = '#8C9396',
  spacing = 0.55, // window bay width
  floor = 0.62, // storey height
  frame = [0.28, 0.32], // fraction of each bay/storey that is wall
  wallRough = 0.85,
  glassRough = 0.18,
  glassMetal = 0.35,
  wallMetal = 0,
  base = 0.45, // solid plinth height
  litChance = 0.35,
} = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color: wall,
    roughness: wallRough,
    metalness: wallMetal,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uGlass = { value: new THREE.Color(glass) };
    shader.uniforms.uRoof = { value: new THREE.Color(roof) };
    shader.uniforms.uGrid = { value: new THREE.Vector2(spacing, floor) };
    shader.uniforms.uFrame = { value: new THREE.Vector2(frame[0], frame[1]) };
    shader.uniforms.uGlassPBR = { value: new THREE.Vector2(glassRough, glassMetal) };
    shader.uniforms.uBase = { value: base };
    shader.uniforms.uLit = { value: litChance };
    shader.uniforms.uNight = cityUniforms.uNight;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vBPos;
        varying vec3 vBNrm;
        varying float vBTop;
        varying float vBSeed;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 bScale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vBSeed = instanceMatrix[3].x * 12.9898 + instanceMatrix[3].z * 78.233;
        #else
          vec3 bScale = vec3(1.0);
          vBSeed = 0.0;
        #endif
        vBPos = position * bScale;
        vBNrm = normal;
        vBTop = bScale.y;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uGlass;
        uniform vec3 uRoof;
        uniform vec2 uGrid;
        uniform vec2 uFrame;
        uniform vec2 uGlassPBR;
        uniform float uBase;
        uniform float uLit;
        uniform float uNight;
        varying vec3 vBPos;
        varying vec3 vBNrm;
        varying float vBTop;
        varying float vBSeed;
        float bHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float bSide = 1.0 - step(0.5, abs(vBNrm.y));
        float bAcross = abs(vBNrm.x) > 0.5 ? vBPos.z : vBPos.x;
        // Centre the bays on each face so windows never get cut at the corners.
        vec2 bCell = vec2(bAcross / uGrid.x + 0.5, (vBPos.y - uBase) / uGrid.y);
        vec2 bF = fract(bCell);
        vec2 bE = uFrame * 0.5;
        float bWin = step(bE.x, bF.x) * step(bF.x, 1.0 - bE.x) * step(bE.y * 1.4, bF.y) * step(bF.y, 1.0 - bE.y * 0.6);
        bWin *= bSide * step(uBase, vBPos.y) * step(vBPos.y, vBTop - 0.3);
        // Floor slabs read as a faint line between storeys.
        float bSlab = bSide * (1.0 - smoothstep(0.0, 0.04, abs(bF.y - 0.02))) * step(uBase, vBPos.y) * 0.08;
        float bRoof = step(0.5, vBNrm.y);
        diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - bSlab), uGlass, bWin);
        diffuseColor.rgb = mix(diffuseColor.rgb, uRoof, bRoof);
        // A slight darkening toward the street grounds each building.
        diffuseColor.rgb *= mix(0.82, 1.0, smoothstep(0.0, 2.0, vBPos.y));
        vec2 bId = floor(bCell) + vec2(vBSeed, vBSeed * 0.37) + floor(vBNrm.xz * 3.0);
        float bLit = bWin * step(1.0 - uLit, bHash(bId)) * uNight;`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, uGlassPBR.x, bWin);`
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, uGlassPBR.y, bWin);`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1.0, 0.72, 0.42) * bLit * 1.4;`
      );
  };
  // Distinct cache key per parameter set.
  mat.customProgramCacheKey = () => `facade-${glass}-${spacing}-${floor}-${frame.join('-')}`;
  return mat;
}

export const FACADES = {
  brick: () => facadeMaterial({ wall: '#ffffff', glass: '#56656C', roof: '#7A746D', spacing: 0.62, floor: 0.66, frame: [0.5, 0.5], glassMetal: 0.25 }),
  stone: () => facadeMaterial({ wall: '#ffffff', glass: '#5C6A70', roof: '#85857F', spacing: 0.6, floor: 0.68, frame: [0.52, 0.48], glassMetal: 0.25 }),
  legis: () =>
    facadeMaterial({ wall: '#C39C84', glass: '#55605F', roof: '#6E6A64', spacing: 0.7, floor: 1.0, frame: [0.5, 0.42], base: 0.6, litChance: 0.25 }),
  concrete: () => facadeMaterial({ wall: '#ffffff', glass: '#5F737D', roof: '#9A9FA0', spacing: 0.6, floor: 0.56, frame: [0.14, 0.46], glassMetal: 0.3 }),
  glass: () =>
    facadeMaterial({
      wall: '#7C8B92',
      glass: '#4F7385',
      roof: '#8C9396',
      spacing: 0.46,
      floor: 0.5,
      frame: [0.07, 0.12],
      wallMetal: 0.4,
      wallRough: 0.4,
      glassRough: 0.06,
      glassMetal: 0.75,
      base: 0.6,
      litChance: 0.4,
    }),
  dark: () =>
    facadeMaterial({
      wall: '#1F2427',
      glass: '#3A4247',
      roof: '#2A2F32',
      spacing: 0.42,
      floor: 0.5,
      frame: [0.14, 0.1],
      wallMetal: 0.5,
      wallRough: 0.45,
      glassRough: 0.08,
      glassMetal: 0.7,
      base: 0.8,
      litChance: 0.45,
    }),
  gold: () =>
    facadeMaterial({
      wall: '#8A6B3E',
      glass: '#C9A160',
      roof: '#6B5A44',
      spacing: 0.45,
      floor: 0.5,
      frame: [0.06, 0.1],
      wallMetal: 0.6,
      wallRough: 0.35,
      glassRough: 0.12,
      glassMetal: 0.9,
      litChance: 0.3,
    }),
  white: () =>
    facadeMaterial({
      wall: '#E8E5DE',
      glass: '#66757C',
      roof: '#B8B6B0',
      spacing: 0.5,
      floor: 0.5,
      frame: [0.5, 0.25],
      base: 0.9,
      litChance: 0.4,
    }),
};
