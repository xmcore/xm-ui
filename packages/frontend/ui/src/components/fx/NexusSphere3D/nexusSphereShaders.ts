/**
 * NexusSphere3D 着色器与辉光纹理工具
 */
import * as THREE from 'three';

export type SpherePhase = 'idle' | 'ready' | 'launching' | 'verified';

export const CORE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vNoise;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3d(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    float n = noise3d(position * 2.4 + vec3(uTime * 0.75, uTime * 0.52, -uTime * 0.6));
    float n2 = noise3d(position * 4.8 - vec3(uTime * 1.1));
    float combined = n * 0.65 + n2 * 0.35;
    vNoise = combined;
    vec3 displaced = position + normal * (combined - 0.5) * (0.045 + uEnergy * 0.09);
    vec4 wp = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const CORE_FRAG = /* glsl */ `
  uniform vec3 uBrand;
  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uEnergy;
  uniform float uHover;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vNoise;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.3);
    float pulse = 0.5 + 0.5 * sin(uTime * (2.2 + uEnergy * 3.0) + vNoise * 6.2831);
    vec3 deep = mix(uBrand * 0.42, uAccent * 0.55, vNoise);
    vec3 glow = mix(uBrand * 1.35, vec3(0.85, 0.98, 1.0), 0.35 + uHover * 0.25);
    vec3 col = mix(deep, glow, clamp(fresnel * 0.9 + pulse * 0.28 + uEnergy * 0.25, 0.0, 1.0));
    float alpha = clamp(0.86 + fresnel * 0.14, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,255,255,0.72)');
  g.addColorStop(0.65, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}
