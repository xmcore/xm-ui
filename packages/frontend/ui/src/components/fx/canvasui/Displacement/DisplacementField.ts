import type { DisplacementOptions } from "./DisplacementShaders";

export interface DisplacementMouse {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vX: number;
  vY: number;
  speed: number;
  gate: number;
  lastT: number;
}

export function stepDisplacementField(
  field: Float32Array,
  cols: number,
  rows: number,
  rowScale: number,
  delta: number,
  tracking: boolean,
  mouse: DisplacementMouse,
  config: Required<DisplacementOptions>,
): boolean {
  const relaxation = Math.min(Math.max(config.relaxation, 0.5), 0.995);
  const decay = Math.pow(relaxation, delta * 60);
  let maxAbs = 0;
  for (let i = 0; i < field.length; i++) {
    const value = field[i] * decay;
    field[i] = value;
    const abs = Math.abs(value);
    if (abs > maxAbs) maxAbs = abs;
  }
  const injecting = tracking && (mouse.vX !== 0 || mouse.vY !== 0);
  if (injecting) {
    const gridX = mouse.x * cols, gridY = mouse.y * rows;
    const maxDist = cols * Math.min(Math.max(config.radius, 0.02), 1);
    const maxSq = maxDist * maxDist;
    const gain = Math.min(Math.max(config.strength, 0), 1) * 100 * mouse.gate;
    for (let j = 0; j < rows; j++) {
      const dy = (gridY - j) * rowScale;
      for (let i = 0; i < cols; i++) {
        const dx = gridX - i;
        const distSq = dx * dx + dy * dy;
        if (distSq < maxSq) {
          const power = Math.min(maxDist / Math.sqrt(distSq), 10);
          const idx = 2 * (i + cols * j);
          field[idx] += gain * mouse.vX * power;
          field[idx + 1] += gain * mouse.vY * power;
        }
      }
    }
  }
  const vDecay = Math.pow(0.9, delta * 60);
  mouse.vX *= vDecay; mouse.vY *= vDecay;
  if (Math.abs(mouse.vX) < 0.0001) mouse.vX = 0;
  if (Math.abs(mouse.vY) < 0.0001) mouse.vY = 0;
  const alive = injecting || mouse.vX !== 0 || mouse.vY !== 0 || maxAbs > 0.03;
  if (!alive && maxAbs > 0) field.fill(0);
  return alive;
}

export function drawDisplacementFrame(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  uniforms: Record<string, WebGLUniformLocation>,
  contentTexture: WebGLTexture,
  fieldTexture: WebGLTexture,
  width: number,
  height: number,
  dpr: number,
  time: number,
  config: Required<DisplacementOptions>,
) {
  gl.useProgram(program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.uniform1i(uniforms.uContent, 0);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
  gl.uniform1i(uniforms.uField, 1);
  gl.uniform2f(uniforms.uResolution, width, height);
  gl.uniform1f(uniforms.uShift, Math.min(Math.max(config.shift, 0), 4));
  gl.uniform1f(uniforms.uAberration, Math.min(Math.max(config.aberration, 0), 3));
  gl.uniform1f(uniforms.uGrain, Math.min(Math.max(config.grain, 0), 1));
  gl.uniform1f(uniforms.uGrainPx, Math.max(1, Math.min(Math.max(config.grainSize, 0.5), 4) * dpr * 1.5));
  gl.uniform1f(uniforms.uGrainTick, Math.floor(time * Math.min(Math.max(config.grainSpeed, 0), 4) * 18));
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, width, height);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
