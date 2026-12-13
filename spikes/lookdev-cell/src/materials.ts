import * as THREE from 'three';
import type { StructureId } from './structures';

// "Translucent illustrative" palette. Hues are grouped by function and explained in the legend;
// colour is never the only cue, because every structure is also named in the list and labels.
export const PALETTE: Record<StructureId, string> = {
  'plasma-membrane': '#8fd3ff',
  nucleus: '#b48cff',
  'nuclear-pore': '#e7d8ff',
  nucleolus: '#6d3fd6',
  chromatin: '#d9a8ff',
  'rough-er': '#4fb3ff',
  'smooth-er': '#5fe0d0',
  golgi: '#ffb347',
  mitochondrion: '#ff7a59',
  lysosome: '#ff5fa2',
  peroxisome: '#9be15d',
  vesicle: '#ffd966',
  ribosome: '#c3d2ec',
  centrosome: '#ffffff',
  microtubule: '#7fa8ff',
};

const FRESNEL_VERT = /* glsl */ `
#include <common>
#include <clipping_planes_pars_vertex>
varying vec3 vN;
varying vec3 vV;
void main() {
  #include <begin_vertex>
  #include <project_vertex>
  #include <clipping_planes_vertex>
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mvPosition.xyz);
}`;

const FRESNEL_FRAG = /* glsl */ `
#include <clipping_planes_pars_fragment>
uniform vec3 uColor;
uniform float uBase;
uniform float uRim;
uniform float uPower;
uniform float uBoost;
varying vec3 vN;
varying vec3 vV;
void main() {
  #include <clipping_planes_fragment>
  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower);
  vec3 col = uColor * (0.55 + 0.9 * f) * (1.0 + 1.6 * uBoost);
  gl_FragColor = vec4(col, clamp(uBase + uRim * f + 0.12 * uBoost, 0.0, 1.0));
  #include <colorspace_fragment>
}`;

export function fresnelMaterial(color: string, base: number, rim: number, power = 2.2) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uBase: { value: base },
      uRim: { value: rim },
      uPower: { value: power },
      uBoost: { value: 0 },
    },
    vertexShader: FRESNEL_VERT,
    fragmentShader: FRESNEL_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    clipping: true,
  });
}

export function organelleMaterial(color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.38,
    metalness: 0,
    clearcoat: 0.7,
    clearcoatRoughness: 0.25,
    sheen: 0.6,
    sheenColor: new THREE.Color('#ffffff'),
    sheenRoughness: 0.5,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.12,
    ...opts,
  });
  m.userData.baseEmissive = m.emissiveIntensity;
  return m;
}

export function transmissionMembrane() {
  return new THREE.MeshPhysicalMaterial({
    color: PALETTE['plasma-membrane'],
    transmission: 1,
    thickness: 0.6,
    roughness: 0.18,
    ior: 1.25,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(PALETTE['plasma-membrane']),
    emissiveIntensity: 0.02,
  });
}

/** Highlight level: 0 = none, 0.5 = hover, 1 = selected. */
export function setHighlight(m: THREE.Material, level: number) {
  if (m instanceof THREE.ShaderMaterial && m.uniforms.uBoost) {
    m.uniforms.uBoost.value = level;
  } else if (m instanceof THREE.MeshStandardMaterial) {
    const base = (m.userData.baseEmissive as number | undefined) ?? m.emissiveIntensity;
    m.userData.baseEmissive = base;
    m.emissiveIntensity = base + level * 0.5;
  }
}
