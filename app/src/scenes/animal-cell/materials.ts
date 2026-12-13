import * as THREE from 'three';
import { createFresnelMaterial } from '../../three/materials/fresnel';

export { createFresnelMaterial as fresnelMaterial };

const RIM_PARS = /* glsl */ `
uniform vec3 uRimColor;
uniform float uRimStrength;`;

const RIM_APPLY = /* glsl */ `
#include <emissivemap_fragment>
{
  float rimF = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.0);
  totalEmissiveRadiance += uRimColor * rimF * uRimStrength;
}`;

/**
 * Glossy "translucent illustrative" organelle material with a fresnel rim used for selection
 * (spike finding #3: mark selection with a rim/outline, not an emissive wash that bloom smears).
 */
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
  const rim = {
    uRimColor: { value: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.7) },
    uRimStrength: { value: 0 },
  };
  m.userData.rim = rim;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, rim);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>${RIM_PARS}`)
      .replace('#include <emissivemap_fragment>', RIM_APPLY);
  };
  // All organelle materials share one program variant.
  m.customProgramCacheKey = () => 'organelle-rim';
  return m;
}

const RIM_STRENGTH = 2.6;

/** Highlight level: 0 = none, 0.5 = hover, 1 = selected. */
export function setHighlight(m: THREE.Material, level: number) {
  if (m instanceof THREE.ShaderMaterial && m.uniforms.uBoost) {
    // Fresnel shells (membrane, nucleus) already read as rims; boost the rim, not the fill.
    m.uniforms.uBoost.value = level * 0.6;
  } else if (m.userData.rim) {
    (m.userData.rim as { uRimStrength: { value: number } }).uRimStrength.value = level * RIM_STRENGTH;
  }
}

export function getHighlight(m: THREE.Material): number {
  if (m instanceof THREE.ShaderMaterial && m.uniforms.uBoost) return m.uniforms.uBoost.value / 0.6;
  const rim = m.userData.rim as { uRimStrength: { value: number } } | undefined;
  return rim ? rim.uRimStrength.value / RIM_STRENGTH : 0;
}
