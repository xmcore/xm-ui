/**
 * WebGPU Next-Gen Native Hardware Shader Pipeline
 */
import type { IShaderRenderer, ShaderPreset, ShaderUniforms } from './types';
import { COMMON_WGSL_VERTEX } from './commonGlsl';
import { LIQUID_CHROME_WGSL } from './liquidChrome';
import { GRAVITATIONAL_SINGULARITY_WGSL } from './gravitationalSingularity';
import { NAVIER_STOKES_FLUID_WGSL } from './navierStokesFluid';
import { HOLOGRAPHIC_DISPERSION_WGSL } from './holographicDispersion';

function getWgslFragmentSource(preset: ShaderPreset): string {
  switch (preset) {
    case 'liquid_chrome':
      return LIQUID_CHROME_WGSL;
    case 'gravitational_singularity':
      return GRAVITATIONAL_SINGULARITY_WGSL;
    case 'navier_stokes_fluid':
      return NAVIER_STOKES_FLUID_WGSL;
    case 'holographic_dispersion':
      return HOLOGRAPHIC_DISPERSION_WGSL;
    default:
      return LIQUID_CHROME_WGSL;
  }
}

export class WebGpuPipeline implements IShaderRenderer {
  private device: any = null;
  private context: any = null;
  private pipeline: any = null;
  private uniformBuffer: any = null;
  private bindGroup: any = null;
  private currentPreset: ShaderPreset = 'liquid_chrome';
  private uniformValues = new Float32Array(32); // 128 bytes uniform buffer

  async init(canvas: HTMLCanvasElement, preset: ShaderPreset): Promise<boolean> {
    if (typeof navigator === 'undefined' || !(navigator as any).gpu) {
      return false;
    }

    try {
      this.currentPreset = preset;
      const adapter = await (navigator as any).gpu.requestAdapter({
        powerPreference: 'high-performance',
      });
      if (!adapter) return false;

      this.device = await adapter.requestDevice();
      this.context = canvas.getContext('webgpu');
      if (!this.context) return false;

      const format = (navigator as any).gpu.getPreferredCanvasFormat();
      this.context.configure({
        device: this.device,
        format,
        alphaMode: 'premultiplied',
      });

      // 创建 128 字节 Uniform 缓冲区 (包含 Phase 2 音画与物理力场通道)
      this.uniformBuffer = this.device.createBuffer({
        size: 128,
        usage: 0x0040 | 0x0008, // GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      });

      return this.buildPipeline(format);
    } catch {
      return false;
    }
  }

  private buildPipeline(format: string): boolean {
    if (!this.device) return false;

    try {
      const shaderModule = this.device.createShaderModule({
        code: COMMON_WGSL_VERTEX + '\n' + getWgslFragmentSource(this.currentPreset),
      });

      this.pipeline = this.device.createRenderPipeline({
        layout: 'auto',
        vertex: {
          module: shaderModule,
          entryPoint: 'vs_main',
        },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_main',
          targets: [
            {
              format,
              blend: {
                color: {
                  srcFactor: 'src-alpha',
                  dstFactor: 'one-minus-src-alpha',
                  operation: 'add',
                },
                alpha: {
                  srcFactor: 'one',
                  dstFactor: 'one-minus-src-alpha',
                  operation: 'add',
                },
              },
            },
          ],
        },
        primitive: {
          topology: 'triangle-list',
        },
      });

      this.bindGroup = this.device.createBindGroup({
        layout: this.pipeline.getBindGroupLayout(0),
        entries: [
          {
            binding: 0,
            resource: {
              buffer: this.uniformBuffer,
            },
          },
        ],
      });

      return true;
    } catch {
      return false;
    }
  }

  updatePreset(preset: ShaderPreset): void {
    if (this.currentPreset === preset) return;
    this.currentPreset = preset;
    if (this.device && this.context) {
      const format = (navigator as any).gpu.getPreferredCanvasFormat();
      this.buildPipeline(format);
    }
  }

  render(uniforms: ShaderUniforms): void {
    if (!this.device || !this.context || !this.pipeline || !this.bindGroup) return;

    // 填充 Float32Array (对齐 WGSL struct)
    // resolution: vec2<f32>, time: f32, speed: f32
    this.uniformValues[0] = uniforms.resolution[0];
    this.uniformValues[1] = uniforms.resolution[1];
    this.uniformValues[2] = uniforms.time;
    this.uniformValues[3] = uniforms.speed;

    // mouse: vec3<f32>, intensity: f32
    this.uniformValues[4] = uniforms.mouse[0];
    this.uniformValues[5] = uniforms.mouse[1];
    this.uniformValues[6] = uniforms.mouse[2];
    this.uniformValues[7] = uniforms.intensity;

    // distortion: f32, tilt: f32, pad0, pad0
    this.uniformValues[8] = uniforms.distortion;
    this.uniformValues[9] = uniforms.tilt;
    this.uniformValues[10] = 0;
    this.uniformValues[11] = 0;

    // primaryColor: vec3<f32>, pad1
    this.uniformValues[12] = uniforms.primaryColor[0];
    this.uniformValues[13] = uniforms.primaryColor[1];
    this.uniformValues[14] = uniforms.primaryColor[2];
    this.uniformValues[15] = 0;

    // secondaryColor: vec3<f32>, pad2
    this.uniformValues[16] = uniforms.secondaryColor[0];
    this.uniformValues[17] = uniforms.secondaryColor[1];
    this.uniformValues[18] = uniforms.secondaryColor[2];
    this.uniformValues[19] = 0;

    // audio: vec4<f32> (bass, mid, treble, beatPulse)
    this.uniformValues[20] = uniforms.audio[0];
    this.uniformValues[21] = uniforms.audio[1];
    this.uniformValues[22] = uniforms.audio[2];
    this.uniformValues[23] = uniforms.audio[3];

    // velocity: vec2<f32>, shockProgress: f32, shockIntensity: f32
    this.uniformValues[24] = uniforms.velocity[0];
    this.uniformValues[25] = uniforms.velocity[1];
    this.uniformValues[26] = uniforms.shockwave[2]; // radius / progress
    this.uniformValues[27] = uniforms.shockwave[3]; // intensity

    // shockCenter: vec2<f32>, pad3: vec2<f32>
    this.uniformValues[28] = uniforms.shockwave[0]; // cx
    this.uniformValues[29] = uniforms.shockwave[1]; // cy
    this.uniformValues[30] = 0;
    this.uniformValues[31] = 0;

    this.device.queue.writeBuffer(this.uniformBuffer, 0, this.uniformValues.buffer);

    const commandEncoder = this.device.createCommandEncoder();
    const textureView = this.context.getCurrentTexture().createView();
    const renderPassDescriptor = {
      colorAttachments: [
        {
          view: textureView,
          clearValue: { r: 0.0, g: 0.0, b: 0.0, a: 0.0 },
          loadOp: 'clear',
          storeOp: 'store',
        },
      ],
    };

    const passEncoder = commandEncoder.beginRenderPass(renderPassDescriptor);
    passEncoder.setPipeline(this.pipeline);
    passEncoder.setBindGroup(0, this.bindGroup);
    passEncoder.draw(6);
    passEncoder.end();

    this.device.queue.submit([commandEncoder.finish()]);
  }

  dispose(): void {
    if (this.uniformBuffer) {
      try { this.uniformBuffer.destroy(); } catch {}
      this.uniformBuffer = null;
    }
    this.device = null;
    this.context = null;
    this.pipeline = null;
    this.bindGroup = null;
  }

  getBackend(): 'webgpu' {
    return 'webgpu';
  }
}
