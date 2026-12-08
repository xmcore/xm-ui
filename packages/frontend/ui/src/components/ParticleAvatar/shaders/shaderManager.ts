/**
 * Shader Manager: Auto-Capability Detection & Fallback Orchestration
 */
import type { IShaderRenderer, ShaderEngine, ShaderPreset } from './types';
import { WebGpuPipeline } from './webgpuPipeline';
import { WebGlPipeline } from './webglPipeline';

export interface ShaderInitResult {
  renderer: IShaderRenderer | null;
  backend: 'webgpu' | 'webgl2' | 'webgl' | 'none';
}

export async function createShaderRenderer(
  canvas: HTMLCanvasElement,
  preset: ShaderPreset,
  preferredEngine: ShaderEngine = 'auto'
): Promise<ShaderInitResult> {
  // 1. 若优先 WebGPU 且硬件支持，尝试 WebGPU 原生管线
  if (preferredEngine === 'webgpu' || preferredEngine === 'auto') {
    const gpuPipe = new WebGpuPipeline();
    const ok = await gpuPipe.init(canvas, preset);
    if (ok) {
      return { renderer: gpuPipe, backend: 'webgpu' };
    }
    gpuPipe.dispose();
  }

  // 2. 若指定 WebGPU 失败或指定 WebGL/Auto，平滑回退至硬件加速 WebGL2/WebGL1
  if (preferredEngine !== 'canvas2d') {
    const glPipe = new WebGlPipeline();
    const ok = await glPipe.init(canvas, preset);
    if (ok) {
      return { renderer: glPipe, backend: glPipe.getBackend() };
    }
    glPipe.dispose();
  }

  // 3. 极端受限环境回退
  return { renderer: null, backend: 'none' };
}
