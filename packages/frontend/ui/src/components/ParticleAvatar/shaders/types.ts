import type { ShaderPreset, ShaderEngine } from '../types';

export type { ShaderPreset, ShaderEngine };

export interface ShaderUniforms {
  time: number;
  resolution: [number, number];
  mouse: [number, number, number]; // x, y, active(0 or 1)
  primaryColor: [number, number, number]; // r, g, b in 0..1
  secondaryColor: [number, number, number]; // r, g, b in 0..1
  speed: number;
  intensity: number;
  distortion: number;
  tilt: number;
  // 🎵 Phase 2: 音画共鸣与力场参数
  audio: [number, number, number, number]; // bass, mid, treble, beatPulse (0..1)
  velocity: [number, number];              // instantaneous pointer velocity
  shockwave: [number, number, number, number]; // cx, cy, radius, intensity
}

export interface IShaderRenderer {
  init(canvas: HTMLCanvasElement, preset: ShaderPreset): Promise<boolean>;
  updatePreset(preset: ShaderPreset): void;
  render(uniforms: ShaderUniforms): void;
  dispose(): void;
  getBackend(): 'webgpu' | 'webgl2' | 'webgl';
}
