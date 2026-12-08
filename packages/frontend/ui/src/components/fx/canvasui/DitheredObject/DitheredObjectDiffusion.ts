import * as THREE from "three";
import { diffuse } from "./DitheredObjectShaders";

export interface DiffusionState {
  target: THREE.WebGLRenderTarget | null;
  texture: THREE.DataTexture | null;
  width: number;
  height: number;
  generation: number;
  ready: boolean;
  pending: boolean;
  pixels: Uint8Array;
  mask: Uint8Array;
  rows: [Float32Array, Float32Array];
}

export function createDiffusionState(): DiffusionState {
  return {
    target: null, texture: null, width: 0, height: 0,
    generation: 0, ready: false, pending: false,
    pixels: new Uint8Array(0), mask: new Uint8Array(0),
    rows: [new Float32Array(0), new Float32Array(0)],
  };
}

export function releaseDiffusionState(d: DiffusionState) {
  d.target?.dispose(); d.texture?.dispose();
  d.target = null; d.texture = null;
}

export function resizeDiffusionState(
  d: DiffusionState, width: number, height: number,
  postMaterial: THREE.ShaderMaterial, methodVal: number,
) {
  if (d.target && d.width === width && d.height === height) return;
  releaseDiffusionState(d);
  d.width = width; d.height = height; d.generation += 1; d.ready = false;
  d.target = new THREE.WebGLRenderTarget(width, height, {
    depthBuffer: false, stencilBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
  });
  d.pixels = new Uint8Array(width * height * 4);
  d.mask = new Uint8Array(width * height);
  d.rows = [new Float32Array(width + 2), new Float32Array(width + 2)];
  d.texture = new THREE.DataTexture(d.mask, width, height, THREE.RedFormat);
  d.texture.needsUpdate = true;
  postMaterial.uniforms.tMask.value = d.texture;
  postMaterial.uniforms.uMethod.value = methodVal;
}

export function runDiffusionPass(
  d: DiffusionState, renderer: THREE.WebGLRenderer,
  levelScene: THREE.Scene, postCamera: THREE.OrthographicCamera,
  postMaterial: THREE.ShaderMaterial, isDisposed: () => boolean, getMethodVal: () => number,
) {
  if (d.pending) return;
  const resolution = postMaterial.uniforms.uResolution.value as THREE.Vector2;
  const gridSize = postMaterial.uniforms.uGridSize.value as number;
  resizeDiffusionState(d, Math.max(Math.ceil(resolution.x / gridSize), 1), Math.max(Math.ceil(resolution.y / gridSize), 1), postMaterial, getMethodVal());
  const surface = d.target;
  if (!surface) return;
  renderer.setRenderTarget(surface);
  renderer.render(levelScene, postCamera);
  const { generation, width, height, pixels } = d;
  d.pending = true;
  renderer.readRenderTargetPixelsAsync(surface, 0, 0, width, height, pixels).then(() => {
    d.pending = false;
    if (isDisposed() || generation !== d.generation) return;
    diffuse(pixels, d.mask, d.rows, width, height);
    if (d.texture) d.texture.needsUpdate = true;
    if (!d.ready) { d.ready = true; postMaterial.uniforms.uMethod.value = getMethodVal(); }
  }).catch(() => { d.pending = false; });
}
