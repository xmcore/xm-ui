/**
 * WebGL2 & WebGL1 Fallback Shader Pipeline
 */
import type { IShaderRenderer, ShaderPreset, ShaderUniforms } from './types';
import { COMMON_VERTEX_GLSL } from './commonGlsl';
import { LIQUID_CHROME_GLSL } from './liquidChrome';
import { GRAVITATIONAL_SINGULARITY_GLSL } from './gravitationalSingularity';
import { NAVIER_STOKES_FLUID_GLSL } from './navierStokesFluid';
import { HOLOGRAPHIC_DISPERSION_GLSL } from './holographicDispersion';

function getFragmentShaderSource(preset: ShaderPreset): string {
  switch (preset) {
    case 'liquid_chrome':
      return LIQUID_CHROME_GLSL;
    case 'gravitational_singularity':
      return GRAVITATIONAL_SINGULARITY_GLSL;
    case 'navier_stokes_fluid':
      return NAVIER_STOKES_FLUID_GLSL;
    case 'holographic_dispersion':
      return HOLOGRAPHIC_DISPERSION_GLSL;
    default:
      return LIQUID_CHROME_GLSL;
  }
}

export class WebGlPipeline implements IShaderRenderer {
  private gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private quadBuffer: WebGLBuffer | null = null;
  private currentPreset: ShaderPreset = 'liquid_chrome';
  private backend: 'webgl2' | 'webgl' = 'webgl2';
  private uniformLocs: Record<string, WebGLUniformLocation | null> = {};

  async init(canvas: HTMLCanvasElement, preset: ShaderPreset): Promise<boolean> {
    this.currentPreset = preset;
    let gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    }) as WebGL2RenderingContext | null;

    if (gl) {
      this.backend = 'webgl2';
    } else {
      gl = canvas.getContext('webgl', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
      }) as WebGLRenderingContext | null;
      this.backend = 'webgl';
    }

    if (!gl) return false;
    this.gl = gl;

    // 创建全屏四边形几何顶点数据
    const quadVertices = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ]);
    this.quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);

    return this.buildProgram();
  }

  private buildProgram(): boolean {
    const gl = this.gl;
    if (!gl) return false;

    if (this.program) {
      gl.deleteProgram(this.program);
      this.program = null;
    }

    const vsSource = COMMON_VERTEX_GLSL;
    const fsSource = getFragmentShaderSource(this.currentPreset);

    const vs = gl.createShader(gl.VERTEX_SHADER);
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    if (!vs || !fs) return false;

    gl.shaderSource(vs, vsSource);
    gl.compileShader(vs);
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return false;
    }

    gl.shaderSource(fs, fsSource);
    gl.compileShader(fs);
    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return false;
    }

    const prog = gl.createProgram();
    if (!prog) return false;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return false;
    }

    this.program = prog;
    gl.useProgram(prog);

    // 绑定 a_position
    const posLoc = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // 缓存常用 uniform 位置
    const names = [
      'u_time', 'u_resolution', 'u_mouse', 'u_primaryColor',
      'u_secondaryColor', 'u_speed', 'u_intensity', 'u_distortion', 'u_tilt',
      'u_audio', 'u_velocity', 'u_shockwave',
    ];
    this.uniformLocs = {};
    for (const name of names) {
      this.uniformLocs[name] = gl.getUniformLocation(prog, name);
    }

    return true;
  }

  updatePreset(preset: ShaderPreset): void {
    if (this.currentPreset === preset) return;
    this.currentPreset = preset;
    this.buildProgram();
  }

  render(uniforms: ShaderUniforms): void {
    const gl = this.gl;
    if (!gl || !this.program) return;

    gl.viewport(0, 0, uniforms.resolution[0], uniforms.resolution[1]);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.program);

    if (this.uniformLocs.u_time) gl.uniform1f(this.uniformLocs.u_time, uniforms.time);
    if (this.uniformLocs.u_resolution) gl.uniform2f(this.uniformLocs.u_resolution, uniforms.resolution[0], uniforms.resolution[1]);
    if (this.uniformLocs.u_mouse) gl.uniform3f(this.uniformLocs.u_mouse, uniforms.mouse[0], uniforms.mouse[1], uniforms.mouse[2]);
    if (this.uniformLocs.u_primaryColor) gl.uniform3f(this.uniformLocs.u_primaryColor, uniforms.primaryColor[0], uniforms.primaryColor[1], uniforms.primaryColor[2]);
    if (this.uniformLocs.u_secondaryColor) gl.uniform3f(this.uniformLocs.u_secondaryColor, uniforms.secondaryColor[0], uniforms.secondaryColor[1], uniforms.secondaryColor[2]);
    if (this.uniformLocs.u_speed) gl.uniform1f(this.uniformLocs.u_speed, uniforms.speed);
    if (this.uniformLocs.u_intensity) gl.uniform1f(this.uniformLocs.u_intensity, uniforms.intensity);
    if (this.uniformLocs.u_distortion) gl.uniform1f(this.uniformLocs.u_distortion, uniforms.distortion);
    if (this.uniformLocs.u_tilt) gl.uniform1f(this.uniformLocs.u_tilt, uniforms.tilt);
    if (this.uniformLocs.u_audio) gl.uniform4f(this.uniformLocs.u_audio, uniforms.audio[0], uniforms.audio[1], uniforms.audio[2], uniforms.audio[3]);
    if (this.uniformLocs.u_velocity) gl.uniform2f(this.uniformLocs.u_velocity, uniforms.velocity[0], uniforms.velocity[1]);
    if (this.uniformLocs.u_shockwave) gl.uniform4f(this.uniformLocs.u_shockwave, uniforms.shockwave[0], uniforms.shockwave[1], uniforms.shockwave[2], uniforms.shockwave[3]);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  dispose(): void {
    if (this.gl && this.program) {
      this.gl.deleteProgram(this.program);
      this.program = null;
    }
    if (this.gl && this.quadBuffer) {
      this.gl.deleteBuffer(this.quadBuffer);
      this.quadBuffer = null;
    }
    this.gl = null;
  }

  getBackend(): 'webgl2' | 'webgl' {
    return this.backend;
  }
}
