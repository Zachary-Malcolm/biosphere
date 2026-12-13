import * as THREE from 'three';

// Fresnel "glass shell" used for membranes (look-dev spike finding #2: far cheaper than transmission).
const VERT = /* glsl */ `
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

const FRAG = /* glsl */ `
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

export function createFresnelMaterial(
  color: THREE.ColorRepresentation,
  base = 0.035,
  rim = 0.55,
  power = 2.4,
) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uBase: { value: base },
      uRim: { value: rim },
      uPower: { value: power },
      uBoost: { value: 0 },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    clipping: true,
  });
}
